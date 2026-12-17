// src/app/services/pacientes-map.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, from, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { cargarPacientesOfflinePorId, combinarConPacientesAuxiliares } from '../data/pacientes-offline-loader';

export interface PacienteMap {
    id: number;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    direccion: string;
    colonia: string;
    telefono: string;
    telefonoFijo: string;
    telefonoCelular: string;
    estatus: string;
    seccion: string;
    lat: number;
    lng: number;
    programa: string;
    curp: string;
    genero: string;
    discapacidades: {
        motriz: boolean;
        visual: boolean;
        auditiva: boolean;
        intelectual: boolean;
        psicosocial: boolean;
    };
    finado: boolean;
    fechaFinado: string;
    zona?: string;
    zonaTrabajo?: string;
    zonaAuxiliar?: string;
}

@Injectable({
    providedIn: 'root'
})
export class PacientesMapService {
    private apiUrl = environment.apiUrl;
    private cachePacientes: PacienteMap[] = [];
    private cacheTimestamp: number = 0;
    private readonly CACHE_TTL = 30000; // 30 segundos
    private memoriaOffline: Map<number, any[]> = new Map();

    // ⭐ CACHE PARA NIVELES DE RIESGO
    private nivelesRiesgoCache: Map<number, string> = new Map();
    private nivelesRiesgoTimestamp: number = 0;
    private cacheEnfermeraId: number | null = null;
    private readonly NIVELES_CACHE_TTL = 30000; // 30 segundos

    constructor(private http: HttpClient) { }

    public obtenerIdEnfermeraActual(): number {
        try {
            const rol = localStorage.getItem('rol');
            const userStr = localStorage.getItem('userData');
            let userObj: any = null;
            if (userStr) {
                userObj = JSON.parse(userStr);
            }

            const esEnlace = rol === 'enlace' || rol === 'distrital' || userObj?.role === 'enlace' || userObj?.role === 'distrital';
            if (esEnlace) {
                const saved = sessionStorage.getItem('enlace_enfermera_mapa');
                if (saved) return Number(saved);
            }

            if (userObj) {
                return userObj.id_personal_enfermeria || userObj.id || 1;
            }
        } catch (e) { }
        return 1;
    }

    clearCache(): void {
        console.log('🧹 [PacientesMapService] Cache limpiado');
        this.cachePacientes = [];
        this.cacheTimestamp = 0;
        this.cacheEnfermeraId = null;
    }

    refreshPacientes(): void {
        console.log('🔄 [PacientesMapService] Forzando recarga de pacientes');
        this.clearCache();
    }

    setPacientesCache(pacientes: any[], idEnfermera?: number): void {
        console.log(`📦 [PacientesMapService] Cache establecido con ${pacientes?.length || 0} pacientes`);
        if (pacientes && pacientes.length > 0) {
            this.cachePacientes = this.procesarPacientes(pacientes);
            this.cacheTimestamp = Date.now();
            this.cacheEnfermeraId = idEnfermera || this.obtenerIdEnfermeraActual();
        }
    }

    getPacientes(idEnfermera?: number): Observable<PacienteMap[]> {
        const id = idEnfermera !== undefined ? idEnfermera : this.obtenerIdEnfermeraActual();
        return this.http.get<any[]>(`${this.apiUrl}/pacientes/enfermera/${id}`).pipe(
            switchMap(data => {
                if (data && Array.isArray(data) && data.length > 0) {
                    return from(combinarConPacientesAuxiliares(id, data)).pipe(
                        map(combinados => this.procesarPacientes(combinados))
                    );
                }
                return from(this.obtenerPacientesOfflineAsync(id)).pipe(
                    map(items => this.procesarPacientes(items || []))
                );
            }),
            catchError(() =>
                from(this.obtenerPacientesOfflineAsync(id)).pipe(
                    map(items => this.procesarPacientes(items || []))
                )
            )
        );
    }

    async getPacientesEnfermera(idEnfermera?: number): Promise<any[]> {
        const id = idEnfermera !== undefined ? idEnfermera : this.obtenerIdEnfermeraActual();
        try {
            console.log(`📥 Intentando obtener pacientes de la BD para enfermera ${id}...`);
            const pacientes = await firstValueFrom(
                this.http.get<any[]>(`${this.apiUrl}/pacientes/enfermera/${id}`)
            );
            console.log(`📊 ${pacientes?.length || 0} pacientes obtenidos de la BD`);

            // ⭐ GUARDAR COPIA LOCAL PARA MODO SIN CONEXIÓN (OFFLINE)
            if (pacientes && Array.isArray(pacientes) && pacientes.length > 0) {
                const pacientesCombinados = await combinarConPacientesAuxiliares(id, pacientes);
                try {
                    localStorage.setItem('cuidalia_pacientes_raw_' + id, JSON.stringify(pacientesCombinados));
                    localStorage.setItem('cuidalia_map_pacientes_' + id, JSON.stringify(pacientesCombinados));
                    console.log(`💾 [Offline Cache] ${pacientesCombinados.length} pacientes guardados localmente para enfermera ${id}`);
                } catch (e) {
                    console.warn('⚠️ No se pudo guardar en localStorage:', e);
                }
                return pacientesCombinados;
            }

            // Si el backend devolvió un array vacío [] (caso de enfermeras 77..92):
            return await this.obtenerPacientesOfflineAsync(id);
        } catch {
            return await this.obtenerPacientesOfflineAsync(id);
        }
    }

    public async obtenerPacientesOfflineAsync(idEnfermera: number): Promise<any[]> {
        const directo = this.leerCacheOfflineSync(idEnfermera);
        const tieneCoords = directo.some((p: any) => p?.lat && p?.lng && Number(p.lat) !== 0 && Number(p.lng) !== 0);
        if (directo.length > 0 && tieneCoords) {
            const combinados = await combinarConPacientesAuxiliares(idEnfermera, directo);
            if (combinados.length > directo.length) {
                this.memoriaOffline.set(Number(idEnfermera), combinados);
                try {
                    localStorage.setItem('cuidalia_pacientes_raw_' + Number(idEnfermera), JSON.stringify(combinados));
                    localStorage.setItem('cuidalia_map_pacientes_' + Number(idEnfermera), JSON.stringify(combinados));
                } catch { }
            }
            return combinados;
        }

        const id = Number(idEnfermera);
        const cargado = await cargarPacientesOfflinePorId(id);
        if (cargado.length > 0) {
            this.memoriaOffline.set(id, cargado);
            try {
                localStorage.setItem('cuidalia_pacientes_raw_' + id, JSON.stringify(cargado));
                localStorage.setItem('cuidalia_map_pacientes_' + id, JSON.stringify(cargado));
            } catch { }
            return cargado;
        }
        return directo;
    }

    private leerCacheOfflineSync(idEnfermera: number): any[] {
        const id = Number(idEnfermera);
        if (this.memoriaOffline.has(id)) {
            return this.memoriaOffline.get(id)!;
        }
        try {
            const localData = localStorage.getItem('cuidalia_pacientes_raw_' + id);
            if (localData) {
                const parsed = JSON.parse(localData);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
            const mapCache = localStorage.getItem('cuidalia_map_pacientes_' + id);
            if (mapCache) {
                const parsed = JSON.parse(mapCache);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (e) { }
        return [];
    }

    public obtenerPacientesOfflineDirecto(idEnfermera: number): any[] {
        const directo = this.leerCacheOfflineSync(idEnfermera);
        if (directo.length > 0) return directo;
        // Dispara precarga en segundo plano para próximas lecturas sin incluir los ~20 MB en el bundle inicial
        this.obtenerPacientesOfflineAsync(idEnfermera).catch(() => { });
        return [];
    }

    private construirNombreCompleto(paciente: any): string {
        if (!paciente) return 'Nombre no disponible';
        const nomCompleto = (paciente.nombreCompleto || paciente.nombre_completo || '').trim();
        if (nomCompleto.length > 3) return nomCompleto;

        const nom = (paciente.nombre || paciente.nombres || '').trim();
        const apP = (paciente.apellidoPaterno || paciente.apellido_paterno || paciente.apPaterno || paciente.paterno || paciente.apellido || '').trim();
        const apM = (paciente.apellidoMaterno || paciente.apellido_materno || paciente.apMaterno || paciente.materno || '').trim();

        if (nom) {
            const nUpper = nom.toUpperCase();
            const pUpper = apP.toUpperCase();
            const mUpper = apM.toUpperCase();

            const contieneP = apP && nUpper.includes(pUpper);
            const contieneM = apM && nUpper.includes(mUpper);

            if (contieneP && contieneM) return nom;
            if (contieneP && !apM) return nom;

            const partes = [nom];
            if (apP && !contieneP) partes.push(apP);
            if (apM && !contieneM) partes.push(apM);
            return partes.filter(Boolean).join(' ').trim();
        }

        if (apP || apM) return `${apP} ${apM}`.trim();
        return 'Nombre no disponible';
    }

    private extraerSeccion(zonaTrabajo: string): string {
        if (!zonaTrabajo) return '';
        const partes = zonaTrabajo.split('-');
        return partes.length >= 2 ? partes[1] : '';
    }

    public extraerColonia(direccion: string, coloniaOriginal?: string): string {
        const origen = (coloniaOriginal || '').trim();
        if (origen && origen.length > 2) {
            const c = origen.toUpperCase();
            const esCodigoZona = /^(?:11[\s-]+)?LEON(?:[\s-]+\d+)?$/i.test(c) || /^11020_LEON/i.test(c);
            if (!esCodigoZona && !c.includes('DISPONIBLE') && !c.includes('SIN COLONIA') && !/^#|^\d+$/i.test(origen) && !c.startsWith('REFS')) {
                if (c.includes('ROSA')) return 'Santa Rosa de Lima';
                if (c.includes('NARANJO')) return 'Los Naranjos';
                if (c.includes('MANANTIAL')) return 'Los Manantiales';
                if (c.includes('MISION') && (c.includes('JOSE') || c.includes('JESUITA'))) return 'Misión de San José';
                if (c.includes('REAL') && c.includes('JOSE')) return 'Real San José';
                if (c.includes('CONSUELO')) return 'San José del Consuelo';
                if (c.includes('VICTORIA')) return 'Residencial Victoria';
                if (c.includes('SANTA FE')) return 'Misión de Santa Fe';
                if (c.includes('CENTRO') || c.includes('OBREGON') || c.includes('HIDALGO')) return 'Zona Centro';
                return origen.replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '').trim();
            }
        }

        if (!direccion) return 'Santa Rosa de Lima';

        let dirSinRefs = direccion;
        if (direccion.includes('|')) {
            dirSinRefs = direccion.split('|')[0].trim();
        } else if (/Refs\.?:/i.test(direccion)) {
            const idx = direccion.search(/Refs\.?:/i);
            dirSinRefs = direccion.substring(0, idx).trim();
        }

        const d = dirSinRefs.toUpperCase().trim();
        if (d.includes('ROSA')) return 'Santa Rosa de Lima';
        if (d.includes('NARANJO')) return 'Los Naranjos';
        if (d.includes('MANANTIAL')) return 'Los Manantiales';
        if (d.includes('MISION') && (d.includes('JOSE') || d.includes('JESUITA'))) return 'Misión de San José';
        if (d.includes('REAL') && d.includes('JOSE')) return 'Real San José';
        if (d.includes('CONSUELO')) return 'San José del Consuelo';
        if (d.includes('VICTORIA')) return 'Residencial Victoria';
        if (d.includes('ARBOLEDA')) return 'Arboledas de San José';
        if (d.includes('PIRUL')) return 'Los Pirules';
        if (d.includes('PRIVANZA') || d.includes('VIREO')) return 'Privanza';
        if (d.includes('CANTERA')) return 'La Cantera';
        if (d.includes('SANTA FE')) return 'Misión de Santa Fe';
        if (d.includes('SANTA CLARA')) return 'Santa Clara';
        if (d.includes('AMERICA')) return 'Américas';
        if (d.includes('CENTRO') || d.includes('OBREGON') || d.includes('HIDALGO')) return 'Zona Centro';
        if (d.includes('MORENA')) return 'Ex Hacienda la Morena';
        if (d.includes('SAN FELIPE')) return 'San Felipe de Jesús';
        if (d.includes('VIBORAS')) return 'Las Víboras';
        if (d.includes('SAN CARLOS')) return 'San Carlos';
        if (d.includes('SAN MIGUEL')) return 'San Miguel';
        if (d.includes('BEETHOVEN') || d.includes('CHOPIN') || d.includes('MOZART') || d.includes('WAGNER') || d.includes('LEON MODERNO')) return 'León Moderno';

        const matchCol = dirSinRefs.match(/(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+([^,\|]+)/i);
        if (matchCol && matchCol[1]) {
            const cand = matchCol[1].trim();
            if (cand.length > 2 && !/^#|^\d+$/i.test(cand) && !/LEON|GTO/i.test(cand)) {
                return cand.replace(/CP\s*\d{5}/gi, '').trim();
            }
        }

        let limpiaDir = dirSinRefs
            .replace(/,\s*LEON\s*,?\s*GUANAJUATO.*$/i, '')
            .replace(/,\s*LEON\s*,?\s*GTO.*$/i, '')
            .replace(/,\s*LEON$/i, '')
            .replace(/,\s*GTO$/i, '')
            .trim();

        const parts = limpiaDir.split(',').map(s => s.trim()).filter(Boolean);
        const numIdx = parts.findIndex(p => /^#|^\d+$/i.test(p));
        if (numIdx !== -1 && numIdx + 1 < parts.length) {
            let postNum = parts.slice(numIdx + 1);
            if (postNum.length > 1 && /^\d+$/.test(postNum[0])) {
                postNum = postNum.slice(1);
            }
            let col = postNum.join(', ').trim()
                .replace(/^[-\d]+,\s*/, '')
                .replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '')
                .trim();
            if (col && col.length > 2 && !/^#|^\d+$/i.test(col) && !/LEON|GTO/i.test(col)) {
                return col;
            }
        }

        if (parts.length >= 2) {
            const ultima = parts[parts.length - 1].trim()
                .replace(/^[-\d]+,\s*/, '')
                .replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '')
                .trim();
            if (ultima.length > 2 && !/^#|^\d+$/i.test(ultima) && !/LEON|GTO/i.test(ultima)) {
                return ultima;
            }
        }

        return 'Santa Rosa de Lima';
    }

    private detectarGenero(nombre: string, curp: string): string {
        if (curp && curp.length >= 11) {
            const sexo = curp.charAt(10).toUpperCase();
            if (sexo === 'H') return 'M';
            if (sexo === 'M') return 'F';
        }
        return 'U';
    }

    private extraerDiscapacidades(paciente: any): { motriz: boolean; visual: boolean; auditiva: boolean; intelectual: boolean; psicosocial: boolean } {
        return {
            motriz: paciente.discapacidadMotriz || false,
            visual: paciente.discapacidadVisual || false,
            auditiva: paciente.discapacidadAuditiva || false,
            intelectual: paciente.discapacidadIntelectual || false,
            psicosocial: paciente.discapacidadPsicosocial || false
        };
    }

    private esFinado(paciente: any): { finado: boolean; fechaFinado: string } {
        const estatus = (paciente.estatus || '').toUpperCase().trim();
        if (estatus === 'FINADO' || estatus === 'DEFUNCIÓN' || estatus === 'DEFUNCION' || paciente.fechaFinado) {
            return {
                finado: true,
                fechaFinado: paciente.fechaFinado ? new Date(paciente.fechaFinado).toLocaleDateString('es-MX') : 'Fecha no registrada'
            };
        }
        return {
            finado: false,
            fechaFinado: ''
        };
    }

    determinarZona(p: any): string {
        const dir = (p.direccion || '').toUpperCase();
        const col = (p.colonia || '').toUpperCase();
        const texto = `${col} ${dir}`.toUpperCase();

        // 1. ZONA SANTA ROSA DE LIMA
        if (texto.includes('SANTA ROSA DE LIMA') || texto.includes('SAN LAZARO') || texto.includes('SAN BENIGNO')) {
            return 'Zona Santa Rosa de Lima';
        }

        // 2. ZONA SAN JOSÉ DEL CONSUELO
        if (texto.includes('SAN JOSE DEL CONSUELO') || texto.includes('CONSUELO') ||
            texto.includes('CORRALES AYALA') || texto.includes('RAFAEL RANGEL') ||
            texto.includes('MANUEL BARANDA') || texto.includes('MANUEL BRANDA') ||
            texto.includes('OBREGON GONZALES') || texto.includes('OBREGON COLE') ||
            texto.includes('SANTO TOMAS DE AQUINO') || texto.includes('TELLEZ CRUCES') ||
            texto.includes('SAN JOSE DE CEMENTOS')) {
            return 'Zona San José del Consuelo';
        }

        // 3. ZONA MISIÓN DE SAN JOSÉ
        if (texto.includes('MISION DE SAN JOSE') || texto.includes('MIS CATEQUISTAS') ||
            texto.includes('MISION CATEQUISTA') || texto.includes('MISION EVANGELICA') ||
            texto.includes('MISION CRISTIANA') || texto.includes('MISION SANTA FE')) {
            return 'Zona Misión de San José';
        }

        // 4. ZONA REAL DE SAN JOSÉ
        if (texto.includes('REAL DE SAN JOSE') || texto.includes('VALLE DE SAN JOSE') ||
            texto.includes('ARBOLEDAS DE SAN JOSE') || texto.includes('FRAY ') ||
            texto.includes('FRAYLES') || texto.includes('VALLE CASTELLAL')) {
            return 'Zona Real de San José';
        }

        // 5. ZONA RESIDENCIAL VICTORIA
        if (texto.includes('VICTORIA') || texto.includes('RECIDENCIAL VICTORIA') ||
            texto.includes('DE LA FAMA') || texto.includes('RENTERIA')) {
            return 'Zona Residencial Victoria';
        }

        // 6. ZONA LOS NARANJOS
        if (texto.includes('NARANJO') || texto.includes('AZAHARES') || texto.includes('AZARES')) {
            return 'Zona Los Naranjos';
        }

        // 7. ZONA EL MANANTIAL
        if (texto.includes('MANANTIAL') || texto.includes('MANANTIALES')) {
            return 'Zona El Manantial';
        }

        // 8. ZONA VALLE DE SEÑORA
        if (texto.includes('VALLE DE SEÑORA') || texto.includes('VALLE DE SENORA') ||
            texto.includes('BISMUTO') || texto.includes('ACTINIO') || texto.includes('OSMIO')) {
            return 'Zona Valle de Señora';
        }

        // 9. ZONA RESIDENCIAL TABACHINES
        if (texto.includes('TABACHINES')) {
            return 'Zona Tabachines';
        }

        // 10. ZONA SAN JUAN DE DIOS
        if (texto.includes('SAN JUAN DE DIOS') || texto.includes('JUAN DE DIOS')) {
            return 'Zona San Juan de Dios';
        }

        // 11. ZONA CENTRO
        if (texto.includes('ZONA CENTRO') || texto.includes('CENTRO') || texto.includes('BARRIO DE SANTIAGO') || texto.includes('COECILLO')) {
            return 'Zona Centro';
        }

        // 12. ZONA COBERTURA METROPOLITANA
        return 'Zona Cobertura Metropolitana';
    }

    public procesarPacientes(pacientesBD: any[]): PacienteMap[] {
        const pacientesConCoords: PacienteMap[] = [];
        let conTelefono = 0;
        let sinTelefono = 0;
        let auditMap: Record<string, any> = {};
        try {
            const rawAudit = localStorage.getItem('cuidalia_auditoria_pacientes');
            if (rawAudit) auditMap = JSON.parse(rawAudit) || {};
        } catch { }

        for (const rawP of pacientesBD) {
            const aud = rawP && rawP.id !== undefined ? auditMap[rawP.id] : null;
            const p = aud ? {
                ...rawP,
                direccion: aud.direccion || rawP.direccion,
                colonia: aud.colonia || rawP.colonia,
                lat: aud.lat ?? rawP.lat,
                lng: aud.lng ?? rawP.lng,
                coordenadas: aud.coordenadas || rawP.coordenadas,
                ref1: aud.ref1 ?? rawP.ref1,
                ref2: aud.ref2 ?? rawP.ref2,
                telefono: aud.telefono || rawP.telefono,
                telefonoCelular: aud.telefonoCelular ?? rawP.telefonoCelular,
                telefonoFijo: aud.telefonoFijo ?? rawP.telefonoFijo,
                estatus: aud.estatus || rawP.estatus,
                finado: aud.finado !== undefined ? aud.finado : rawP.finado
            } : rawP;

            if (p.nombre === 'Usuario' || p.nombre?.toLowerCase().includes('prueba')) {
                continue;
            }

            const nombreCompleto = this.construirNombreCompleto(p);
            const direccion = p.direccion || '';
            const colRaw = (p.colonia || '').trim();
            const colRawUpper = colRaw.toUpperCase();
            const colEsCodigoZona = /^(?:11[\s-]+)?LEON(?:[\s-]+\d+)?$/i.test(colRawUpper) || /^11020_LEON/i.test(colRawUpper);
            const coloniaValida = colRaw.length > 2 &&
                !colEsCodigoZona &&
                !colRawUpper.includes('DISPONIBLE') &&
                !colRawUpper.includes('SIN COLONIA') &&
                !colRawUpper.includes('NO DISPONIBLE') &&
                !/^#|^\d+$/i.test(colRaw) &&
                !colRawUpper.startsWith('REFS');
            const colonia = coloniaValida ? colRaw : this.extraerColonia(direccion, p.zonaTrabajo);
            const seccion = this.extraerSeccion(p.zonaTrabajo || p.seccion || '') || '277';

            let lat = p.lat ? parseFloat(p.lat) : null;
            let lng = p.lng ? parseFloat(p.lng) : null;

            let estatus = p.estatus || 'pendiente';
            const estatusUpper = estatus.toUpperCase().trim();
            if (estatusUpper === 'RECHAZO' || estatusUpper === 'RECHAZADO' || estatusUpper.includes('NO QUISO') || estatusUpper.includes('RECHAZ')) estatus = 'rechazo';
            else if (estatusUpper === 'VISITADO' || estatusUpper === 'COMPLETADO' || estatusUpper === 'COMPLETADA') estatus = 'visitado';
            else if (estatusUpper === 'PENDIENTE DE VISITA' || estatusUpper === 'SIN VISITA' || estatusUpper === 'PENDIENTE') estatus = 'pendiente';
            else if (estatusUpper === 'CAMBIO DE DOMICILIO') estatus = 'cambio_domicilio';
            else if (estatusUpper === 'INCIDENCIA' || estatusUpper.includes('NO ENCONTRAD') || estatusUpper.includes('NO SE ENCONTR') || estatusUpper.includes('NO LOCALIZ')) estatus = 'incidencia';
            else if (estatusUpper === 'FINADO' || estatusUpper === 'DEFUNCIÓN' || estatusUpper === 'DEFUNCION') estatus = 'finado';

            const telefonoFijo = p.telefonoFijo || '';
            const telefonoCelular = p.telefonoCelular || '';

            let telefonoFormateado = 'No disponible';
            if (telefonoFijo && telefonoCelular) {
                telefonoFormateado = `${telefonoFijo} / ${telefonoCelular}`;
            } else if (telefonoCelular) {
                telefonoFormateado = `${telefonoCelular}`;
            } else if (telefonoFijo) {
                telefonoFormateado = `${telefonoFijo}`;
            }

            if (telefonoFormateado !== 'No disponible') {
                conTelefono++;
            } else {
                sinTelefono++;
            }

            const curp = p.curp || '';
            const genero = this.detectarGenero(p.nombre, curp);

            const discapacidades = this.extraerDiscapacidades(p);
            const finadoInfo = this.esFinado(p);
            const zona = this.determinarZona(p);

            pacientesConCoords.push({
                id: p.id || 0,
                nombre: nombreCompleto,
                apellidoPaterno: p.apellidoPaterno || '',
                apellidoMaterno: p.apellidoMaterno || '',
                direccion: direccion || 'Dirección no disponible',
                colonia: colonia,
                telefono: telefonoFormateado,
                telefonoFijo: telefonoFijo,
                telefonoCelular: telefonoCelular,
                estatus: estatus,
                seccion: seccion,
                programa: p.programa || 'PAM',
                lat: lat || 0,
                lng: lng || 0,
                curp: curp,
                genero: genero,
                discapacidades: discapacidades,
                finado: finadoInfo.finado,
                fechaFinado: finadoInfo.fechaFinado,
                zona: zona,
                zonaTrabajo: p.zonaTrabajo || '',
                zonaAuxiliar: p.zonaAuxiliar || ''
            });
        }

        console.log(`✅ ${pacientesConCoords.length} pacientes procesados`);
        console.log(`📞 Con teléfono: ${conTelefono} de ${pacientesConCoords.length}`);
        console.log(`📭 Sin teléfono: ${sinTelefono} de ${pacientesConCoords.length}`);
        console.log(`🎨 Pacientes con discapacidad: ${pacientesConCoords.filter(p => p.discapacidades.motriz || p.discapacidades.visual || p.discapacidades.auditiva || p.discapacidades.intelectual || p.discapacidades.psicosocial).length}`);
        console.log(`💀 Pacientes finados: ${pacientesConCoords.filter(p => p.finado).length}`);

        return pacientesConCoords;
    }

    async getPacientesConCoordenadas(idEnfermera?: number): Promise<PacienteMap[]> {
        const id = idEnfermera !== undefined ? idEnfermera : this.obtenerIdEnfermeraActual();
        if (this.cachePacientes.length > 0 && this.cacheEnfermeraId === id && (Date.now() - this.cacheTimestamp) < this.CACHE_TTL) {
            console.log(`📦 Usando cache de pacientes (${this.cachePacientes.length} pacientes) para enfermera ${id}`);
            return this.cachePacientes;
        }

        try {
            console.log(`📥 Obteniendo pacientes para el mapa para enfermera ${id}...`);
            const pacientesBD = await this.getPacientesEnfermera(id);

            if (!pacientesBD || pacientesBD.length === 0) {
                return [];
            }

            const pacientesProcesados = this.procesarPacientes(pacientesBD);

            this.cachePacientes = pacientesProcesados;
            this.cacheEnfermeraId = id;
            this.cacheTimestamp = Date.now();

            return pacientesProcesados;
        } catch {
            return [];
        }
    }

    // ⭐ ============================================
    // ⭐ OBTENER PACIENTES CON FILTROS APLICADOS
    // ⭐ ============================================

    public clasificarRiesgoPaciente(p: any): 'g1' | 'g2' | 'g3' | 'g4' {
        const estatus = (p?.estatus || '').toUpperCase().trim();
        if (p?.finado || estatus === 'FINADO' || Boolean(p?.fechaFinado)) return 'g4';
        if (estatus === 'VISITADO' || estatus === 'COMPLETADA' || estatus === 'COMPLETADO') return 'g1';
        if (
            estatus.includes('RECHAZ') ||
            estatus.includes('NO QUISO') ||
            estatus.includes('INCIDENCIA') ||
            estatus.includes('CAMBIO DE DOMICILIO') ||
            estatus.includes('CAMBIO_DOMICILIO')
        ) {
            return 'g3';
        }
        return 'g2';
    }

    getPacientesConFiltros(idEnfermera?: number, filtros?: {
        perfiles?: { adulto?: boolean; discapacitado?: boolean; finado?: boolean };
        riesgos?: { g1?: boolean; g2?: boolean; g3?: boolean; g4?: boolean };
        zona?: string;
        coloniaTerritorial?: string;
    }): PacienteMap[] {
        const id = idEnfermera !== undefined ? idEnfermera : this.obtenerIdEnfermeraActual();
        let pacientes = this.cachePacientes;

        if (pacientes.length === 0 || (idEnfermera !== undefined && this.cacheEnfermeraId !== id)) {
            const offline = this.obtenerPacientesOfflineDirecto(id);
            if (offline && offline.length > 0) {
                this.setPacientesCache(offline, id);
                pacientes = this.cachePacientes;
            }
        }

        if (!filtros) return pacientes;

        let resultado = [...pacientes];

        if (filtros.zona && filtros.zona.trim() !== '' && filtros.zona.toUpperCase() !== 'TODAS LAS ZONAS' && filtros.zona.toUpperCase() !== 'TODAS') {
            const zonaFiltro = filtros.zona.toUpperCase().trim();
            resultado = resultado.filter(p => {
                const zTrabajo = ((p as any).zonaTrabajo || p.zona || this.determinarZona(p) || '').toUpperCase().trim();
                if (zTrabajo) {
                    return zTrabajo === zonaFiltro;
                }
                const direccion = (p.direccion || '').toUpperCase();
                const colonia = (p.colonia || '').toUpperCase();
                return direccion.includes(zonaFiltro) || colonia.includes(zonaFiltro);
            });
        }

        if (filtros.coloniaTerritorial && filtros.coloniaTerritorial.trim() !== '' && filtros.coloniaTerritorial.toUpperCase() !== 'TODAS LAS ZONAS') {
            const colFiltro = filtros.coloniaTerritorial.toUpperCase().trim();
            resultado = resultado.filter(p => {
                const zTerritorial = (p.zona || this.determinarZona(p) || '').toUpperCase().trim();
                return zTerritorial === colFiltro;
            });
        }

        const perfiles = filtros.perfiles || {};
        const hayFiltrosPerfil = perfiles.adulto || perfiles.discapacitado || perfiles.finado;

        if (hayFiltrosPerfil) {
            resultado = resultado.filter(p => {
                const programa = (p.programa || '').toUpperCase();
                const estatus = (p.estatus || '').toUpperCase();
                const esFinado = Boolean(p.finado || estatus === 'FINADO' || (p as any).fechaFinado);
                const esDiscapacitado = Boolean(
                    programa === 'PCD' || programa.includes('PCD') ||
                    programa === 'DISCAPACIDAD' || programa.includes('DIS') ||
                    p.discapacidades?.motriz || p.discapacidades?.visual ||
                    p.discapacidades?.auditiva || p.discapacidades?.intelectual ||
                    p.discapacidades?.psicosocial
                );
                const esAdulto = Boolean(!esDiscapacitado && (programa === 'PAM' || programa.includes('ADULTO') || programa.includes('PAM') || programa.includes('MAYOR')));

                if (perfiles.finado && esFinado) return true;
                if (perfiles.discapacitado && esDiscapacitado && !esFinado) return true;
                if (perfiles.adulto && esAdulto && !esFinado) return true;
                return false;
            });
        }

        const riesgos = filtros.riesgos || {};
        const hayFiltrosRiesgo = riesgos.g1 || riesgos.g2 || riesgos.g3 || riesgos.g4;

        if (hayFiltrosRiesgo) {
            resultado = resultado.filter(p => {
                const riesgo = this.clasificarRiesgoPaciente(p);
                if (riesgos.g1 && riesgo === 'g1') return true;
                if (riesgos.g2 && riesgo === 'g2') return true;
                if (riesgos.g3 && riesgo === 'g3') return true;
                if (riesgos.g4 && riesgo === 'g4') return true;
                return false;
            });
        }

        return resultado;
    }

    // ⭐ ============================================
    // ⭐ NIVELES DE RIESGO - MÉTODOS PARA BACKEND
    // ⭐ ============================================

    /**
     * Obtener todos los niveles de riesgo del backend
     */
    async cargarNivelesRiesgoDesdeBackend(): Promise<void> {
        try {
            console.log('📊 Cargando niveles de riesgo del backend...');
            const response = await firstValueFrom(
                this.http.get<any[]>(`${this.apiUrl}/pacientes/niveles-riesgo`)
            );

            if (response && Array.isArray(response)) {
                this.nivelesRiesgoCache = new Map();
                response.forEach(item => {
                    if (item.pacienteId && item.nivelRiesgo) {
                        this.nivelesRiesgoCache.set(item.pacienteId, item.nivelRiesgo);
                    }
                });
                this.nivelesRiesgoTimestamp = Date.now();
                console.log(`✅ ${this.nivelesRiesgoCache.size} niveles de riesgo cargados`);
            }
        } catch {
            // Silencioso en modo offline
        }
    }

    /**
     * Obtener nivel de riesgo de un paciente específico
     */
    async obtenerNivelRiesgoPaciente(pacienteId: number): Promise<string | null> {
        try {
            if (this.nivelesRiesgoCache.has(pacienteId)) {
                return this.nivelesRiesgoCache.get(pacienteId) || null;
            }

            const response = await firstValueFrom(
                this.http.get<any>(`${this.apiUrl}/pacientes/${pacienteId}/nivel-riesgo`)
            );

            if (response && response.nivelRiesgo) {
                this.nivelesRiesgoCache.set(pacienteId, response.nivelRiesgo);
                return response.nivelRiesgo;
            }
            return null;
        } catch {
            return null;
        }
    }

    /**
     * Actualizar nivel de riesgo de un paciente
     */
    async actualizarNivelRiesgo(
        pacienteId: number,
        nivelRiesgo: string | null,
        usuarioId: number = 1
    ): Promise<{ success: boolean; message: string; nivelRiesgo: string | null }> {
        try {
            const response = await firstValueFrom(
                this.http.patch<any>(`${this.apiUrl}/pacientes/${pacienteId}/nivel-riesgo`, {
                    nivelRiesgo: nivelRiesgo,
                    usuarioId: usuarioId
                })
            );

            if (response && response.success) {
                if (nivelRiesgo) {
                    this.nivelesRiesgoCache.set(pacienteId, nivelRiesgo);
                } else {
                    this.nivelesRiesgoCache.delete(pacienteId);
                }
                console.log(`✅ Nivel de riesgo actualizado para paciente ${pacienteId}: ${nivelRiesgo}`);
            }

            return response;
        } catch (error) {
            // ⭐ CORREGIDO: manejar error de tipo unknown
            const errorMessage = error instanceof Error ? error.message : 'Error al actualizar nivel de riesgo';
            return {
                success: false,
                message: errorMessage,
                nivelRiesgo: null
            };
        }
    }

    /**
     * Obtener pacientes con nivel de riesgo incluido
     */
    async getPacientesConNivelRiesgo(idEnfermera?: number): Promise<any[]> {
        const id = idEnfermera !== undefined ? idEnfermera : this.obtenerIdEnfermeraActual();
        try {
            const response = await firstValueFrom(
                this.http.get<any[]>(`${this.apiUrl}/pacientes/enfermera/${id}/con-riesgo`)
            );
            return response || [];
        } catch {
            return [];
        }
    }

    /**
     * Notificar cambio en niveles de riesgo (para actualizar dashboard)
     */
    notificarCambioNivelesRiesgo(pacienteId: number, nivelRiesgo: string | null): void {
        window.dispatchEvent(new CustomEvent('nivelesRiesgoActualizados', {
            detail: {
                pacienteId: pacienteId,
                nivelRiesgo: nivelRiesgo,
                timestamp: new Date().toISOString()
            }
        }));
    }

    /**
     * Obtener nivel de riesgo de un paciente desde el cache (síncrono)
     */
    getNivelRiesgoFromCache(pacienteId: number): string | null {
        return this.nivelesRiesgoCache.get(pacienteId) || null;
    }
}