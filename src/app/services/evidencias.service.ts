// src/app/services/evidencias.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of } from 'rxjs';
import { environment } from '../../environments/environment';

export type CarpetaEvidencia = 
  | 'Cursos'
  | 'Documentos'
  | 'Foto de fotográfica (pacientes realizados)'
  | 'Visitas (fotos y video pacientes en la tablet)'
  | 'Incidencias';

export interface EvidenciaArchivo {
  id: string | number;
  idPersonalEnfermeria: number;
  nombreEnfermera: string;
  distrito: string;
  zona: string;
  zs: number | string;
  carpeta: CarpetaEvidencia;
  fechaEvidencia: string; // YYYY-MM-DD
  fechaHoraSubida: string; // Formatted "09/11/2026 14:35:10"
  timestampSubida: number; // Date.now()
  nombreArchivo: string;
  tipoArchivo: 'foto' | 'video' | 'documento';
  mimeType: string;
  tamanoBytes: number;
  tamanoFormateado: string;
  urlArchivo: string; // Base64 dataURL or URL
  descripcion?: string;
  subidaATiempo: boolean;
  origenAutomatico?: boolean; // True if from Incidencias or Visitas
  idIncidencia?: number;
  idPaciente?: number;
  nombrePaciente?: string;
  esDemostracion?: boolean;
  esDocumentoGenerado?: boolean;
}

export interface EstadoDiaEvidencia {
  fecha: string; // YYYY-MM-DD
  fechaFormateada: string; // "Lunes 09 de Noviembre"
  esHoy: boolean;
  esPasado: boolean;
  tieneEvidencias: boolean;
  totalArchivos: number;
  bloqueadoPorCandado: boolean; // True si ya pasó el día y no se subió evidencia
  leyenda: string;
  colorEstado: 'verde' | 'rojo' | 'azul' | 'gris';
  horaEntrega?: string;
}

@Injectable({
  providedIn: 'root'
})
export class EvidenciasService {
  private apiUrl = environment.apiUrl;
  private STORAGE_KEY = 'cuidalia_evidencias_digitales_v1';
  private readonly IDB_NAME = 'cuidalia_evidencias_media_v1';
  private readonly IDB_STORE = 'archivos';
  private readonly IDB_MARKER = '__IDB__';

  private memoriaLista: EvidenciaArchivo[] | null = null;
  private mediaCache = new Map<string, string>();
  private idbPromise: Promise<IDBDatabase | null> | null = null;
  private hidratadoIdb = false;

  public evidenciasActualizadas$ = new Subject<void>();

  public readonly CARPETAS: CarpetaEvidencia[] = [
    'Cursos',
    'Documentos',
    'Foto de fotográfica (pacientes realizados)',
    'Visitas (fotos y video pacientes en la tablet)',
    'Incidencias'
  ];

  constructor(private http: HttpClient) {
    this.sincronizarIncidenciasAutomaticas();
    this.hidratarDesdeIndexedDB();
  }

  private abrirIndexedDB(): Promise<IDBDatabase | null> {
    if (this.idbPromise) return this.idbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }
    this.idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(this.IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.IDB_STORE)) {
            db.createObjectStore(this.IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.idbPromise;
  }

  private guardarMediaEnIdb(id: string | number, data: string | Blob): Promise<boolean> {
    return this.abrirIndexedDB().then(db => {
      if (!db) return false;
      return new Promise<boolean>((resolve) => {
        try {
          const tx = db.transaction(this.IDB_STORE, 'readwrite');
          tx.objectStore(this.IDB_STORE).put(data, String(id));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    });
  }

  private eliminarMediaEnIdb(id: string | number): void {
    this.abrirIndexedDB().then(db => {
      if (!db) return;
      try {
        const tx = db.transaction(this.IDB_STORE, 'readwrite');
        tx.objectStore(this.IDB_STORE).delete(String(id));
      } catch {}
    });
  }

  public hidratarDesdeIndexedDB(): Promise<void> {
    if (this.hidratadoIdb) return Promise.resolve();
    this.hidratadoIdb = true;
    return this.abrirIndexedDB().then(db => {
      if (!db) return;
      return new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(this.IDB_STORE, 'readonly');
          const store = tx.objectStore(this.IDB_STORE);
          const req = store.openCursor();
          let cambios = false;

          req.onsuccess = () => {
            const cursor = req.result;
            if (cursor) {
              const key = String(cursor.key);
              const val = cursor.value;
              if (typeof val === 'string' && val.length > 0) {
                this.mediaCache.set(key, val);
                cambios = true;
              } else if (val instanceof Blob) {
                const blobUrl = URL.createObjectURL(val);
                this.mediaCache.set(key, blobUrl);
                cambios = true;
              }
              cursor.continue();
            } else {
              if (cambios && this.memoriaLista) {
                this.memoriaLista.forEach(item => {
                  const cachedUrl = this.mediaCache.get(String(item.id));
                  if (cachedUrl && (!item.urlArchivo || item.urlArchivo === this.IDB_MARKER)) {
                    item.urlArchivo = cachedUrl;
                  }
                });
                this.evidenciasActualizadas$.next();
              }
              resolve();
            }
          };
          req.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    });
  }

  /**
   * Prepara un archivo (foto, video o documento) de forma rápida sin congelar el navegador.
   * Comprime fotografías grandes automáticamente y usa Blob para videos pesados.
   */
  public prepararArchivoSubida(file: File): Promise<{
    urlArchivo: string;
    blobParaIdb?: Blob;
    tamanoBytes: number;
    mimeType: string;
  }> {
    const esFoto = file.type.startsWith('image/');
    const esVideo = file.type.startsWith('video/');

    // Videos o archivos muy grandes (> 8 MB): usar Blob directo + IndexedDB (instantáneo, 0 lag)
    if (esVideo || file.size > 8 * 1024 * 1024) {
      const blobUrl = URL.createObjectURL(file);
      return Promise.resolve({
        urlArchivo: blobUrl,
        blobParaIdb: file,
        tamanoBytes: file.size,
        mimeType: file.type || (esVideo ? 'video/mp4' : 'application/octet-stream')
      });
    }

    // Fotos: comprimir inteligentemente para carga y visualización instantánea
    if (esFoto && file.size > 220 * 1024) {
      return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          try {
            const MAX_DIM = 1600;
            let { width, height } = img;
            if (width > MAX_DIM || height > MAX_DIM) {
              const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
              width = Math.round(width * ratio);
              height = Math.round(height * ratio);
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
              URL.revokeObjectURL(objectUrl);
              const approxBytes = Math.round((dataUrl.length * 3) / 4);
              resolve({
                urlArchivo: dataUrl,
                tamanoBytes: approxBytes,
                mimeType: 'image/jpeg'
              });
              return;
            }
          } catch {}
          URL.revokeObjectURL(objectUrl);
          this.leerComoDataUrl(file).then(resolve);
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          this.leerComoDataUrl(file).then(resolve);
        };
        img.src = objectUrl;
      });
    }

    return this.leerComoDataUrl(file);
  }

  private leerComoDataUrl(file: File): Promise<{
    urlArchivo: string;
    blobParaIdb?: Blob;
    tamanoBytes: number;
    mimeType: string;
  }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          urlArchivo: String(reader.result || ''),
          tamanoBytes: file.size,
          mimeType: file.type || 'application/octet-stream'
        });
      };
      reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
      reader.onabort = () => reject(new Error('Lectura cancelada'));
      reader.readAsDataURL(file);
    });
  }

  private persistirMetadatosLocalStorage(lista: EvidenciaArchivo[]): void {
    const compacta = lista.map(item => {
      const url = item.urlArchivo || '';
      // Guardar en localStorage solo URLs ligeras; los archivos pesados viven en IndexedDB
      const guardarSoloReferencia = url.startsWith('blob:') || (url.length > 65000 && !item.esDocumentoGenerado);
      return guardarSoloReferencia
        ? { ...item, urlArchivo: this.IDB_MARKER }
        : item;
    });

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(compacta));
    } catch {
      // Si aún excede cuota, pasar también cualquier otro dataURL grande a referencia IDB
      try {
        const ultraCompacta = compacta.map(item => {
          if (item.urlArchivo && item.urlArchivo.length > 12000 && !item.esDocumentoGenerado) {
            this.guardarMediaEnIdb(item.id, item.urlArchivo);
            return { ...item, urlArchivo: this.IDB_MARKER };
          }
          return item;
        });
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(ultraCompacta));
      } catch (e2) {
        console.warn('localStorage saturado; las evidencias permanecen activas en IndexedDB y memoria.', e2);
      }
    }
  }

  /**
   * Obtiene la fecha local actual en formato YYYY-MM-DD
   */
  public getFechaHoy(): string {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  /**
   * Formatea fecha en español legible
   */
  public formatearFechaLegible(fechaStr: string): string {
    if (!fechaStr) return '';
    const partes = fechaStr.split('-');
    if (partes.length !== 3) return fechaStr;
    const d = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    const opciones: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const str = d.toLocaleDateString('es-MX', opciones);
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Verifica si un día está bloqueado por candado
   * REGLA:
   * - Día de hoy: ABIERTO para subir (todo el día)
   * - Días pasados con evidencias: ABIERTO en modo consulta
   * - Días pasados SIN evidencias: BLOQUEADO CON CANDADO 🔒 ("Evidencia no subida en el día")
   */
  public verificarEstadoDia(fechaStr: string, idEnfermera: number, carpeta?: CarpetaEvidencia): EstadoDiaEvidencia {
    const hoyStr = this.getFechaHoy();
    const esHoy = fechaStr === hoyStr;
    const esPasado = fechaStr < hoyStr;

    const evidenciasDelDia = this.getEvidencias(idEnfermera, carpeta).filter(e => e.fechaEvidencia === fechaStr);
    const tieneEvidencias = evidenciasDelDia.length > 0;
    const totalArchivos = evidenciasDelDia.length;

    let bloqueadoPorCandado = false;
    let leyenda = '';
    let colorEstado: 'verde' | 'rojo' | 'azul' | 'gris' = 'azul';
    let horaEntrega: string | undefined;

    if (tieneEvidencias) {
      colorEstado = 'verde';
      const primerEvidencia = evidenciasDelDia[0];
      horaEntrega = primerEvidencia.fechaHoraSubida;
      leyenda = `Evidencia registrada: ${primerEvidencia.fechaHoraSubida}`;
    } else {
      colorEstado = 'azul';
      bloqueadoPorCandado = false;
      leyenda = 'Subida habilitada: Se registrará la fecha y hora exacta de entrega';
    }

    return {
      fecha: fechaStr,
      fechaFormateada: this.formatearFechaLegible(fechaStr),
      esHoy,
      esPasado,
      tieneEvidencias,
      totalArchivos,
      bloqueadoPorCandado: false,
      leyenda,
      colorEstado,
      horaEntrega
    };
  }

  /**
   * Obtiene la lista de evidencias filtradas por enfermera y opcionalmente carpeta
   */
  public getEvidencias(idEnfermera?: number, carpeta?: CarpetaEvidencia): EvidenciaArchivo[] {
    if (!this.memoriaLista) {
      let list: EvidenciaArchivo[] = [];
      try {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        if (raw) {
          list = JSON.parse(raw);
        }
      } catch (e) {
        console.error('Error leyendo evidencias de localStorage:', e);
      }

      // 1. Limpieza activa: ELIMINAR CUALQUIER FOTO O ARCHIVO DE INTERNET (Unsplash, HTTP externo o demos)
      if (list && list.length > 0) {
        const antes = list.length;
        list = list.filter(e => {
          const url = (e.urlArchivo || '').toLowerCase();
          const esInternet = url.includes('unsplash.com') ||
                             url.startsWith('http://') ||
                             url.startsWith('https://') ||
                             e.esDemostracion === true;
          return !esInternet;
        });
        if (list.length !== antes) {
          this.persistirMetadatosLocalStorage(list);
        }
      }

      // 2. Si no hay evidencias o se borraron, sembrar únicamente los documentos oficiales institucionales (PDFs reales)
      if (!list || list.length === 0) {
        list = this.generarEvidenciasIniciales();
        this.persistirMetadatosLocalStorage(list);
      } else {
        // 3. Garantizar que los documentos institucionales generados usen siempre la última versión vectorial del PDF
        //    sin sobreescribir PDFs reales subidos manualmente por el personal.
        let modificado = false;
        list.forEach(e => {
          const cachedUrl = this.mediaCache.get(String(e.id));
          if (cachedUrl && (!e.urlArchivo || e.urlArchivo === this.IDB_MARKER)) {
            e.urlArchivo = cachedUrl;
          }
          if (e.tipoArchivo === 'documento' && e.urlArchivo !== this.IDB_MARKER && this.debeRegenerarPdfInstitucional(e)) {
            e.esDocumentoGenerado = true;
            e.urlArchivo = this.generarPdfInstitucional(e);
            modificado = true;
          }
        });
        if (modificado) {
          this.persistirMetadatosLocalStorage(list);
        }
      }

      this.memoriaLista = list;
    }

    let resultado = this.memoriaLista.map(e => {
      const cachedUrl = this.mediaCache.get(String(e.id));
      if (cachedUrl && (!e.urlArchivo || e.urlArchivo === this.IDB_MARKER)) {
        e.urlArchivo = cachedUrl;
      }
      return e;
    });

    if (idEnfermera) {
      resultado = resultado.filter(e => e.idPersonalEnfermeria === Number(idEnfermera));
    }

    if (carpeta) {
      resultado = resultado.filter(e => e.carpeta === carpeta);
    }

    return [...resultado].sort((a, b) => b.timestampSubida - a.timestampSubida);
  }

  /**
   * Genera evidencias iniciales institucionales (únicamente documentos y constancias oficiales, sin fotos de internet)
   */
  private generarEvidenciasIniciales(): EvidenciaArchivo[] {
    const demo: EvidenciaArchivo[] = [
      {
        id: 'ev_init_doc_1',
        idPersonalEnfermeria: 8,
        nombreEnfermera: 'ANA LAURA GUERRERO DE LA ROSA',
        distrito: 'DISTRITO 03',
        zona: '11 LEON 238',
        zs: 5,
        carpeta: 'Cursos',
        fechaEvidencia: '2026-11-05',
        fechaHoraSubida: '2026-11-05 16:20:00',
        timestampSubida: Date.now() - 86400000 * 5,
        nombreArchivo: 'Constancia_Atencion_Geriatrica_Avanzada.pdf',
        tipoArchivo: 'documento',
        mimeType: 'application/pdf',
        tamanoBytes: 412000,
        tamanoFormateado: '402 KB',
        urlArchivo: this.generarPdfInstitucional({
          nombreEnfermera: 'ANA LAURA GUERRERO DE LA ROSA',
          zona: '11 LEON 238',
          distrito: 'DISTRITO 03',
          fechaEvidencia: '2026-11-05',
          nombreArchivo: 'Constancia_Atencion_Geriatrica_Avanzada.pdf',
          carpeta: 'Cursos',
          descripcion: 'Curso oficial de cuidados paliativos y paciente geriátrico en atención primaria'
        }),
        descripcion: 'Curso oficial de cuidados paliativos y paciente geriátrico en atención primaria',
        subidaATiempo: true,
        esDocumentoGenerado: true
      },
      {
        id: 'ev_init_doc_2',
        idPersonalEnfermeria: 8,
        nombreEnfermera: 'ANA LAURA GUERRERO DE LA ROSA',
        distrito: 'DISTRITO 03',
        zona: '11 LEON 238',
        zs: 5,
        carpeta: 'Documentos',
        fechaEvidencia: '2026-11-02',
        fechaHoraSubida: '2026-11-02 08:30:12',
        timestampSubida: Date.now() - 86400000 * 8,
        nombreArchivo: 'Plan_Trabajo_Mensual_Noviembre_2026.pdf',
        tipoArchivo: 'documento',
        mimeType: 'application/pdf',
        tamanoBytes: 310000,
        tamanoFormateado: '302 KB',
        urlArchivo: this.generarPdfInstitucional({
          nombreEnfermera: 'ANA LAURA GUERRERO DE LA ROSA',
          zona: '11 LEON 238',
          distrito: 'DISTRITO 03',
          fechaEvidencia: '2026-11-02',
          nombreArchivo: 'Plan_Trabajo_Mensual_Noviembre_2026.pdf',
          carpeta: 'Documentos',
          descripcion: 'Cronograma y rutas programadas para el ciclo de 20 días en León 238'
        }),
        descripcion: 'Cronograma y rutas programadas para el ciclo de 20 días en León 238',
        subidaATiempo: true,
        esDocumentoGenerado: true
      },
      {
        id: 'ev_init_doc_3',
        idPersonalEnfermeria: 3,
        nombreEnfermera: 'SALOMON GOMEZ ALFEREZ',
        distrito: 'DISTRITO 03',
        zona: '11 LEON 12',
        zs: 6,
        carpeta: 'Cursos',
        fechaEvidencia: '2026-11-01',
        fechaHoraSubida: '2026-11-01 11:15:00',
        timestampSubida: Date.now() - 86400000 * 9,
        nombreArchivo: 'Acreditacion_Urgencias_Domiciliarias.pdf',
        tipoArchivo: 'documento',
        mimeType: 'application/pdf',
        tamanoBytes: 520000,
        tamanoFormateado: '508 KB',
        urlArchivo: this.generarPdfInstitucional({
          nombreEnfermera: 'SALOMON GOMEZ ALFEREZ',
          zona: '11 LEON 12',
          distrito: 'DISTRITO 03',
          fechaEvidencia: '2026-11-01',
          nombreArchivo: 'Acreditacion_Urgencias_Domiciliarias.pdf',
          carpeta: 'Cursos',
          descripcion: 'Acreditación en reanimación cardiopulmonar y emergencias prehospitalarias'
        }),
        descripcion: 'Acreditación en reanimación cardiopulmonar y emergencias prehospitalarias',
        subidaATiempo: true,
        esDocumentoGenerado: true
      }
    ];

    return demo;
  }

  /**
   * Sube una o varias evidencias (disponible en cualquier momento, con respaldo en IndexedDB)
   */
  public guardarEvidencia(evidencia: EvidenciaArchivo, blobParaIdb?: Blob): boolean {
    const list = this.getEvidencias();
    if (evidencia.urlArchivo && evidencia.urlArchivo !== this.IDB_MARKER) {
      this.mediaCache.set(String(evidencia.id), evidencia.urlArchivo);
      this.guardarMediaEnIdb(evidencia.id, blobParaIdb || evidencia.urlArchivo);
    }

    list.unshift(evidencia);
    this.memoriaLista = list;
    this.persistirMetadatosLocalStorage(list);
    this.replicarEnServidor(evidencia);
    this.evidenciasActualizadas$.next();
    return true;
  }

  /**
   * Elimina una evidencia por su ID (si está autorizado)
   */
  public eliminarEvidencia(id: string | number): boolean {
    const list = this.getEvidencias();
    const filtrada = list.filter(e => String(e.id) !== String(id));
    this.memoriaLista = filtrada;
    this.mediaCache.delete(String(id));
    this.eliminarMediaEnIdb(id);
    this.persistirMetadatosLocalStorage(filtrada);
    this.evidenciasActualizadas$.next();
    return true;
  }

  /**
   * Actualiza la nota o descripción capturada de una evidencia
   */
  public actualizarDescripcion(id: string | number, descripcion: string): boolean {
    const list = this.getEvidencias();
    const item = list.find(e => String(e.id) === String(id));
    if (item) {
      item.descripcion = descripcion;
      if (item.tipoArchivo === 'documento' && this.debeRegenerarPdfInstitucional(item)) {
        item.urlArchivo = this.generarPdfInstitucional(item);
      }
      this.memoriaLista = list;
      this.persistirMetadatosLocalStorage(list);
      return true;
    }
    return false;
  }

  /**
   * Actualiza una evidencia completa en el almacenamiento
   */
  public actualizarEvidencia(evidencia: EvidenciaArchivo): boolean {
    const list = this.getEvidencias();
    const idx = list.findIndex(e => String(e.id) === String(evidencia.id));
    if (idx !== -1) {
      list[idx] = evidencia;
      if (evidencia.urlArchivo && evidencia.urlArchivo !== this.IDB_MARKER) {
        this.mediaCache.set(String(evidencia.id), evidencia.urlArchivo);
      }
      this.memoriaLista = list;
      this.persistirMetadatosLocalStorage(list);
      return true;
    }
    return false;
  }

  /**
   * Determina si un documento debe regenerarse con el generador institucional vectorial
   * (protegiendo archivos PDF reales subidos manualmente por el usuario)
   */
  public debeRegenerarPdfInstitucional(evidencia: Partial<EvidenciaArchivo>): boolean {
    if (!evidencia || evidencia.tipoArchivo !== 'documento') return false;
    if (evidencia.esDocumentoGenerado === false) return false;
    if (evidencia.esDocumentoGenerado === true) return true;
    const idStr = String(evidencia.id || '');
    if (idStr.startsWith('ev_init_doc_')) return true;
    const url = (evidencia.urlArchivo || '').trim();
    if (url === this.IDB_MARKER) return false;
    if (!url) return true;
    // Detectar PDFs generados anteriormente por el generador institucional (v1 o v2)
    if (url.startsWith('data:application/pdf;base64,')) {
      try {
        const b64 = url.split(',')[1] || '';
        const sliceLen = Math.min(b64.length, 2400);
        const safeLen = sliceLen - (sliceLen % 4);
        const preview = atob(b64.substring(0, safeLen));
        if (
          preview.includes('%CUIDALIA-INST-PDF') ||
          preview.includes('GOBIERNO DE MEXICO') ||
          preview.includes('GOBIERNO DE M\\311XICO') ||
          preview.includes('SCXC-D03')
        ) {
          return true;
        }
      } catch {
        return false;
      }
    }
    return false;
  }

  /**
   * Calcula un Folio Único Institucional determinístico compartido entre Vista Nítida y PDF
   */
  public obtenerFolioInstitucional(evidencia: Partial<EvidenciaArchivo> | null | undefined): string {
    const nombreArchivo = evidencia?.nombreArchivo || 'Documento_Oficial.pdf';
    const nombreEnf = (evidencia?.nombreEnfermera || 'PERSONAL DE ENFERMERÍA').toUpperCase();
    let hash = 0;
    const seed = `${nombreArchivo}|${nombreEnf}`;
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i);
      hash |= 0;
    }
    return `SCXC-D03-2026-${(Math.abs(hash) % 900000) + 100000}`;
  }

  /**
   * Calcula la Cadena Digital de Seguridad institucional compartida entre Vista Nítida y PDF
   */
  public obtenerCadenaDigital(evidencia: Partial<EvidenciaArchivo> | null | undefined): string {
    const fecha = evidencia?.fechaEvidencia || this.getFechaHoy();
    return `SCXC|D03|${fecha}|VALIDADO_EXPEDIENTE_DIGITAL_LEON_GTO`;
  }

  /**
   * Convierte una Data URL de PDF en una Blob URL para renderizado nítido en visor iframe o pestaña nueva
   */
  public crearBlobUrlPdf(url: string): string | null {
    if (!url || !url.startsWith('data:')) return null;
    try {
      const partes = url.split(',');
      const mime = partes[0].match(/:(.*?);/)?.[1] || 'application/pdf';
      const byteCharacters = atob(partes[1]);
      const byteNumbers = new Uint8Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const blob = new Blob([byteNumbers], { type: mime });
      return URL.createObjectURL(blob);
    } catch (e) {
      console.error('Error creando Blob URL de PDF:', e);
      return null;
    }
  }

  /**
   * Genera un archivo PDF institucional vectorial en formato horizontal (US Letter Landscape 792x612)
   * idéntico a la Vista Nítida Oficial: con acentos WinAnsi, texto centrado, sello VALIDADO,
   * barra de acento borgoña, ajuste automático de líneas y nombre completo sin recortes.
   */
  public generarPdfInstitucional(evidencia: Partial<EvidenciaArchivo>): string {
    const nombreEnf = (evidencia.nombreEnfermera || 'PERSONAL DE ENFERMERÍA').toUpperCase().trim();
    const zona = (evidencia.zona || '11 LEÓN').trim();
    const fecha = (evidencia.fechaEvidencia || evidencia.fechaHoraSubida || this.getFechaHoy()).trim();
    const nombreArchivo = evidencia.nombreArchivo || 'Documento_Oficial.pdf';
    const desc = (evidencia.descripcion || 'Documento oficial registrado cronológicamente en el repositorio institucional del Distrito 03 Guanajuato.').trim();
    const tituloDoc = nombreArchivo
      .replace(/\.(pdf|docx|doc)$/i, '')
      .replace(/_/g, ' ')
      .trim()
      .toUpperCase();

    const folio = this.obtenerFolioInstitucional(evidencia);
    const cadenaDigital = this.obtenerCadenaDigital(evidencia);

    // Codificador WinAnsi con escapes octales para acentos españoles y símbolos (áéíóúñÁÉÍÓÚÑ•¿¡)
    const winAnsiMap: Record<number, number> = {
      0x2022: 0x95, // •
      0x2013: 0x96, // –
      0x2014: 0x97, // —
      0x2018: 0x91, // ‘
      0x2019: 0x92, // ’
      0x201C: 0x93, // “
      0x201D: 0x94, // ”
      0x2026: 0x85  // …
    };

    const encodeWinAnsi = (text: string): string => {
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const code = text.charCodeAt(i);
        if (ch === '\\') {
          out += '\\\\';
        } else if (ch === '(') {
          out += '\\(';
        } else if (ch === ')') {
          out += '\\)';
        } else if (code >= 0x20 && code <= 0x7E) {
          out += ch;
        } else if (code >= 0xA0 && code <= 0xFF) {
          out += '\\' + code.toString(8).padStart(3, '0');
        } else if (winAnsiMap[code] !== undefined) {
          out += '\\' + winAnsiMap[code].toString(8).padStart(3, '0');
        } else {
          // Fallback ASCII seguro para caracteres fuera de WinAnsi
          const stripped = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          for (let j = 0; j < stripped.length; j++) {
            const sc = stripped.charCodeAt(j);
            if (sc >= 0x20 && sc <= 0x7E) {
              out += stripped[j] === '(' || stripped[j] === ')' || stripped[j] === '\\'
                ? '\\' + stripped[j]
                : stripped[j];
            }
          }
        }
      }
      return out;
    };

    // Estimación precisa de ancho de texto para Helvetica / Helvetica-Bold (centrado matemático)
    const measureText = (text: string, fontSize: number, bold: boolean): number => {
      let units = 0;
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === ' ') {
          units += 0.278;
        } else if ('iIl1|!:;.,\'`'.includes(c)) {
          units += bold ? 0.295 : 0.265;
        } else if ('fjtJr()[]-/\\•'.includes(c)) {
          units += bold ? 0.37 : 0.34;
        } else if ('MW@%'.includes(c)) {
          units += bold ? 0.90 : 0.85;
        } else if ('mw'.includes(c)) {
          units += bold ? 0.80 : 0.75;
        } else if (c >= 'A' && c <= 'Z' || 'ÁÉÍÓÚÑ'.includes(c)) {
          units += bold ? 0.715 : 0.675;
        } else {
          units += bold ? 0.575 : 0.535;
        }
      }
      return units * fontSize;
    };

    // Ajuste automático de texto en múltiples líneas
    const wrapText = (text: string, maxWidth: number, fontSize: number, bold: boolean, maxLines: number): string[] => {
      const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      if (words.length === 0) return [''];
      const lines: string[] = [];
      let current = words[0];

      for (let i = 1; i < words.length; i++) {
        const candidate = `${current} ${words[i]}`;
        if (measureText(candidate, fontSize, bold) <= maxWidth) {
          current = candidate;
        } else {
          lines.push(current);
          current = words[i];
          if (lines.length === maxLines - 1) {
            const rest = [current, ...words.slice(i + 1)].join(' ');
            let trimmed = rest;
            while (trimmed.length > 3 && measureText(`${trimmed}...`, fontSize, bold) > maxWidth) {
              trimmed = trimmed.slice(0, -1).trim();
            }
            lines.push(trimmed === rest ? rest : `${trimmed}...`);
            return lines;
          }
        }
      }
      lines.push(current);
      return lines;
    };

    const fmt = (n: number) => Number(n.toFixed(2)).toString();

    const roundedRect = (x: number, y: number, w: number, h: number, r: number): string => {
      const radius = Math.min(r, w / 2, h / 2);
      const k = 0.55228475 * radius;
      return [
        `${fmt(x + radius)} ${fmt(y)} m`,
        `${fmt(x + w - radius)} ${fmt(y)} l`,
        `${fmt(x + w - radius + k)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + radius - k)} ${fmt(x + w)} ${fmt(y + radius)} c`,
        `${fmt(x + w)} ${fmt(y + h - radius)} l`,
        `${fmt(x + w)} ${fmt(y + h - radius + k)} ${fmt(x + w - radius + k)} ${fmt(y + h)} ${fmt(x + w - radius)} ${fmt(y + h)} c`,
        `${fmt(x + radius)} ${fmt(y + h)} l`,
        `${fmt(x + radius - k)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - radius + k)} ${fmt(x)} ${fmt(y + h - radius)} c`,
        `${fmt(x)} ${fmt(y + radius)} l`,
        `${fmt(x)} ${fmt(y + radius - k)} ${fmt(x + radius - k)} ${fmt(y)} ${fmt(x + radius)} ${fmt(y)} c`,
        'h'
      ].join('\n');
    };

    const PAGE_W = 792;
    const PAGE_H = 612;
    const CX = PAGE_W / 2;

    const cmds: string[] = [];

    const drawText = (
      text: string,
      x: number,
      y: number,
      fontSize: number,
      bold: boolean,
      rgb: string
    ) => {
      cmds.push(
        `${rgb} rg`,
        'BT',
        `${bold ? '/F1' : '/F2'} ${fmt(fontSize)} Tf`,
        `${fmt(x)} ${fmt(y)} Td`,
        `(${encodeWinAnsi(text)}) Tj`,
        'ET'
      );
    };

    const drawCenteredText = (
      text: string,
      cx: number,
      y: number,
      fontSize: number,
      bold: boolean,
      rgb: string
    ) => {
      const w = measureText(text, fontSize, bold);
      drawText(text, cx - w / 2, y, fontSize, bold, rgb);
    };

    // Paleta exacta de Vista Nítida Oficial
    const C_WINE = '0.439 0.122 0.184';      // #701F2F
    const C_GOLD = '0.831 0.686 0.216';      // #D4AF37
    const C_GOLD_BG = '0.996 0.953 0.780';   // #FEF3C7
    const C_GOLD_BD = '0.961 0.820 0.259';   // #F5D142
    const C_GOLD_TXT = '0.573 0.251 0.055';  // #92400E
    const C_CREAM = '1.000 0.988 0.976';     // #FFFCF9
    const C_WHITE = '1 1 1';
    const C_DARK = '0.122 0.161 0.216';      // #1F2937
    const C_SLATE = '0.294 0.333 0.388';     // #4B5563
    const C_MUTED = '0.420 0.447 0.502';     // #6B7280
    const C_LINE = '0.898 0.906 0.922';      // #E5E7EB
    const C_CARD_BG = '0.973 0.980 0.988';   // #F8FAFC
    const C_CARD_BD = '0.886 0.910 0.941';   // #E2E8F0
    const C_SEAL_BG = '1.000 0.961 0.969';   // #FFF5F7
    const C_SIG_LINE = '0.612 0.639 0.686';  // #9CA3AF

    // 1. Fondo blanco completo de página
    cmds.push(`${C_WHITE} rg`, `0 0 ${PAGE_W} ${PAGE_H} re`, 'f');

    // 2. Marco exterior borgoña (#701F2F) con fondo crema (#FFFCF9)
    cmds.push(
      'q',
      `${C_CREAM} rg`,
      `${C_WINE} RG`,
      '2.4 w',
      roundedRect(26, 24, 740, 564, 10),
      'B',
      'Q'
    );

    // 3. Marco interior dorado (#D4AF37) con hoja blanca (#FFFFFF)
    cmds.push(
      'q',
      `${C_WHITE} rg`,
      `${C_GOLD} RG`,
      '1.1 w',
      roundedRect(36, 34, 720, 544, 7),
      'B',
      'Q'
    );

    // 4. Encabezado institucional centrado
    drawCenteredText('GOBIERNO DE MÉXICO • SECRETARÍA DE BIENESTAR', CX, 540, 13.5, true, C_DARK);
    drawCenteredText('PROGRAMA SOCIAL SALUD CASA POR CASA', CX, 522, 11, true, C_WINE);
    drawCenteredText('DIRECCIÓN DE ENFERMERÍA Y ATENCIÓN PRIMARIA EN SALUD', CX, 506, 8.8, true, C_SLATE);

    // Línea separadora institucional (dorada con centro borgoña)
    cmds.push(
      'q',
      `${C_GOLD} RG`,
      '1.0 w',
      '118 492 m 674 492 l S',
      `${C_WINE} RG`,
      '1.8 w',
      '306 492 m 486 492 l S',
      'Q'
    );

    // 5. Título principal del documento (autoajustable si es muy largo)
    let titleSize = 18;
    if (measureText(tituloDoc, titleSize, true) > 650) titleSize = 15;
    if (measureText(tituloDoc, titleSize, true) > 650) titleSize = 12.5;
    const titleLines = wrapText(tituloDoc, 650, titleSize, true, 2);
    if (titleLines.length === 1) {
      drawCenteredText(titleLines[0], CX, 459, titleSize, true, C_WINE);
    } else {
      drawCenteredText(titleLines[0], CX, 466, titleSize, true, C_WINE);
      drawCenteredText(titleLines[1], CX, 450, titleSize, true, C_WINE);
    }

    // 6. Píldora dorada oficial centrada
    const badgeText = 'EXPEDIENTE DIGITAL DE ACREDITACIÓN INSTITUCIONAL EN SALUD';
    const badgeTextW = measureText(badgeText, 8.5, true);
    const badgeW = badgeTextW + 30;
    const badgeH = 20;
    const badgeX = CX - badgeW / 2;
    const badgeY = 423;
    cmds.push(
      'q',
      `${C_GOLD_BG} rg`,
      `${C_GOLD_BD} RG`,
      '1.0 w',
      roundedRect(badgeX, badgeY, badgeW, badgeH, 10),
      'B',
      'Q'
    );
    drawCenteredText(badgeText, CX, badgeY + 6.8, 8.5, true, C_GOLD_TXT);

    // 7. Bloque de acreditación y nombre completo de enfermera
    drawCenteredText(
      'Se hace constar que el presente documento oficial ampara y acredita a:',
      CX,
      395,
      11,
      false,
      C_SLATE
    );

    let nameSize = 19;
    if (measureText(nombreEnf, nameSize, true) > 610) nameSize = 16;
    if (measureText(nombreEnf, nameSize, true) > 610) nameSize = 13.5;
    const nameW = measureText(nombreEnf, nameSize, true);
    drawCenteredText(nombreEnf, CX, 364, nameSize, true, C_WINE);

    // Línea sutil bajo el nombre
    const underlineHalf = Math.min(nameW / 2 + 18, 310);
    cmds.push(
      'q',
      `${C_LINE} RG`,
      '1.4 w',
      `${fmt(CX - underlineHalf)} 353 m ${fmt(CX + underlineHalf)} 353 l S`,
      'Q'
    );

    // 8. Fila de metadatos centrada (Zona + Fecha con etiquetas regulares y valores en negrita)
    const metaParts: { text: string; bold: boolean; color: string }[] = [
      { text: 'Zona de Cobertura: ', bold: false, color: C_MUTED },
      { text: `${zona} (Distrito 03 Guanajuato)`, bold: true, color: C_DARK },
      { text: '      ', bold: false, color: C_MUTED },
      { text: 'Fecha de Registro Oficial: ', bold: false, color: C_MUTED },
      { text: fecha, bold: true, color: C_DARK }
    ];
    const metaSize = 10.2;
    const totalMetaW = metaParts.reduce((acc, p) => acc + measureText(p.text, metaSize, p.bold), 0);
    let cursorX = CX - totalMetaW / 2;
    for (const part of metaParts) {
      drawText(part.text, cursorX, 329, metaSize, part.bold, part.color);
      cursorX += measureText(part.text, metaSize, part.bold);
    }

    // 9. Caja de Descripción Operativa / Acreditación Académica con barra izquierda borgoña
    const boxX = 64;
    const boxY = 224;
    const boxW = 664;
    const boxH = 84;
    cmds.push(
      'q',
      `${C_CARD_BG} rg`,
      `${C_CARD_BD} RG`,
      '1.0 w',
      roundedRect(boxX, boxY, boxW, boxH, 7),
      'B',
      // Barra vertical izquierda borgoña sólida
      `${C_WINE} rg`,
      roundedRect(boxX, boxY, 5, boxH, 2.5),
      'f',
      'Q'
    );

    // Pequeño ícono vectorial de lista junto al título de descripción
    cmds.push(
      'q',
      `${C_WINE} rg`,
      roundedRect(84, 286, 8, 9.5, 1.5),
      'f',
      `${C_WHITE} RG`,
      '1.1 w',
      '86 290.5 m 87.6 288.8 l 90.4 292.6 l S',
      'Q'
    );
    drawText('DESCRIPCIÓN OPERATIVA / ACREDITACIÓN ACADÉMICA:', 97, 287, 8.8, true, C_WINE);

    const descLines = wrapText(desc, boxW - 44, 10.8, false, 3);
    descLines.forEach((line, idx) => {
      drawText(line, 84, 266 - idx * 16, 10.8, false, C_DARK);
    });

    // 10. Fila de Firmas Institucionales + Sello Circular VALIDADO
    const leftSigCx = 196;
    const rightSigCx = 596;
    const sigLineY = 160;

    // Líneas punteadas/finas de firma
    cmds.push(
      'q',
      `${C_SIG_LINE} RG`,
      '0.9 w',
      '[3 2.5] 0 d',
      `${fmt(leftSigCx - 102)} ${sigLineY} m ${fmt(leftSigCx + 102)} ${sigLineY} l S`,
      `${fmt(rightSigCx - 102)} ${sigLineY} m ${fmt(rightSigCx + 102)} ${sigLineY} l S`,
      'Q'
    );

    // Firma izquierda
    drawCenteredText('Coordinación Distrital', leftSigCx, 144, 10.2, true, C_DARK);
    drawCenteredText('Distrito 03 Guanajuato', leftSigCx, 129, 9.3, false, C_MUTED);

    // Sello circular central VALIDADO
    const sealR = 32;
    const sealCy = 156;
    cmds.push(
      'q',
      `${C_SEAL_BG} rg`,
      `${C_WINE} RG`,
      '1.8 w',
      '[3.5 2.8] 0 d',
      roundedRect(CX - sealR, sealCy - sealR, sealR * 2, sealR * 2, sealR),
      'B',
      '[] 0 d',
      // Ícono vectorial de sello oficial en el centro
      `${C_WINE} rg`,
      roundedRect(CX - 9, sealCy + 2, 18, 4.2, 1.5),
      'f',
      roundedRect(CX - 3, sealCy + 5.5, 6, 7.5, 2),
      'f',
      roundedRect(CX - 5, sealCy + 11.5, 10, 5.5, 2.7),
      'f',
      'Q'
    );
    drawCenteredText('VALIDADO', CX, sealCy - 12.5, 7.5, true, C_WINE);

    // Firma derecha (nombre completo con ajuste de línea si es largo, nunca recortado)
    drawCenteredText('Enfermera Titular Responsable', rightSigCx, 144, 10.2, true, C_DARK);
    const sigNameLines = wrapText(nombreEnf, 224, 9.0, false, 2);
    sigNameLines.forEach((line, idx) => {
      drawCenteredText(line, rightSigCx, 129 - idx * 12, 9.0, false, C_MUTED);
    });

    // 11. Pie digital con Folio Único Institucional y Cadena Digital (idénticos a Vista Nítida)
    cmds.push(
      'q',
      '0.820 0.835 0.859 RG',
      '0.9 w',
      '[3 3] 0 d',
      '64 98 m 728 98 l S',
      'Q'
    );

    const folioLbl = 'Folio Único Institucional: ';
    drawText(folioLbl, 64, 78, 8.8, true, C_DARK);
    drawText(folio, 64 + measureText(folioLbl, 8.8, true), 78, 8.8, false, C_MUTED);

    const hashLbl = 'Cadena Digital de Seguridad: ';
    drawText(hashLbl, 64, 62, 8.8, true, C_DARK);
    drawText(cadenaDigital, 64 + measureText(hashLbl, 8.8, true), 62, 8.8, false, C_MUTED);

    const streamContent = cmds.join('\n');
    const encoder = new TextEncoder();
    const streamBytes = encoder.encode(streamContent);

    const objects: { num: number; str: string; offset: number }[] = [];
    const addObject = (content: string) => {
      const objNum = objects.length + 1;
      objects.push({ num: objNum, str: `${objNum} 0 obj\n${content}\nendobj\n`, offset: 0 });
      return objNum;
    };

    // 1: Catalog
    addObject(`<< /Type /Catalog /Pages 2 0 R >>`);
    // 2: Pages
    addObject(`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`);
    // 3: Page (Landscape 792x612)
    addObject(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>`);
    // 4: Content Stream
    addObject(`<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream`);
    // 5: Helvetica-Bold con WinAnsiEncoding (acentos españoles nativos)
    addObject(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`);
    // 6: Helvetica Regular con WinAnsiEncoding (acentos españoles nativos)
    addObject(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`);

    const header = '%PDF-1.4\n%CUIDALIA-INST-PDF-V2\n';
    let currentOffset = encoder.encode(header).length;
    for (let i = 0; i < objects.length; i++) {
      objects[i].offset = currentOffset;
      currentOffset += encoder.encode(objects[i].str).length;
    }

    const xrefOffset = currentOffset;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 0; i < objects.length; i++) {
      xref += `${String(objects[i].offset).padStart(10, '0')} 00000 n \n`;
    }

    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    let fullPdf = header;
    for (const obj of objects) {
      fullPdf += obj.str;
    }
    fullPdf += xref + trailer;

    const bytes = encoder.encode(fullPdf);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return `data:application/pdf;base64,${btoa(binary)}`;
  }

  /**
   * Sincroniza incidencias capturadas en el sistema para que aparezcan en la carpeta 'Incidencias'
   */
  public sincronizarIncidenciasAutomaticas(): void {
    try {
      const rawIncidencias = localStorage.getItem('incidencias');
      if (!rawIncidencias) return;
      const incidencias = JSON.parse(rawIncidencias);
      if (!Array.isArray(incidencias)) return;

      const userStr = localStorage.getItem('userData');
      const user = userStr ? JSON.parse(userStr) : null;
      const idEnf = user?.id_personal_enfermeria || user?.id || 1;
      const nomEnf = user?.nombreCompleto || `${user?.nombre || ''} ${user?.apellidoPaterno || ''}`.trim() || 'ENFERMERA';

      const evidenciasExistentes = this.getEvidencias();

      incidencias.forEach((inc: any) => {
        const idInc = inc.id || inc.idIncidencias;
        const yaExiste = evidenciasExistentes.some(e => e.idIncidencia === idInc);
        if (!yaExiste && inc.fotos && Array.isArray(inc.fotos) && inc.fotos.length > 0) {
          inc.fotos.forEach((fotoUrl: string, idx: number) => {
            const fechaInc = inc.fecha ? inc.fecha.split('T')[0] : this.getFechaHoy();
            const evidenciaAuto: EvidenciaArchivo = {
              id: `inc_${idInc}_${idx}_${Date.now()}`,
              idPersonalEnfermeria: idEnf,
              nombreEnfermera: nomEnf,
              distrito: 'DISTRITO 03',
              zona: user?.zona || '11 LEON',
              zs: user?.zs || 5,
              carpeta: 'Incidencias',
              fechaEvidencia: fechaInc,
              fechaHoraSubida: `${fechaInc} 12:00:00 (Auto-Incidencia)`,
              timestampSubida: Date.now(),
              nombreArchivo: `Incidencia_${inc.tipo || 'Campo'}_${idx + 1}.jpg`,
              tipoArchivo: 'foto',
              mimeType: 'image/jpeg',
              tamanoBytes: 125000,
              tamanoFormateado: '122 KB',
              urlArchivo: fotoUrl,
              descripcion: `Incidencia: ${inc.descripcion || 'Sin descripción'} (Paciente: ${inc.datosPaciente?.nombre || 'Registrado'})`,
              subidaATiempo: true,
              origenAutomatico: true,
              idIncidencia: idInc,
              nombrePaciente: inc.datosPaciente?.nombre
            };
            evidenciasExistentes.unshift(evidenciaAuto);
          });
        }
      });

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(evidenciasExistentes));
    } catch (e) {
      console.error('Error sincronizando incidencias automáticas:', e);
    }
  }

  /**
   * Replica el registro en el servidor PostgreSQL (evidencia_digital)
   */
  private replicarEnServidor(evidencia: EvidenciaArchivo): void {
    // Intento de guardado en API
    const payload = {
      id_personal_enfermeria: evidencia.idPersonalEnfermeria,
      nombre_enfermera: evidencia.nombreEnfermera,
      distrito: evidencia.distrito,
      zona: evidencia.zona,
      zs: evidencia.zs,
      carpeta: evidencia.carpeta,
      fecha_evidencia: evidencia.fechaEvidencia,
      nombre_archivo: evidencia.nombreArchivo,
      tipo_archivo: evidencia.tipoArchivo,
      tamano_bytes: evidencia.tamanoBytes,
      url_archivo: evidencia.urlArchivo.startsWith('data:') ? 'base64_stored_locally' : evidencia.urlArchivo,
      descripcion: evidencia.descripcion,
      subida_a_tiempo: evidencia.subidaATiempo
    };

    this.http.post(`${this.apiUrl}/evidencias`, payload).subscribe({
      next: () => console.log('✅ Evidencia replicada en servidor'),
      error: () => console.log('📶 Evidencia almacenada localmente con persistencia')
    });
  }

  /**
   * Helper para formatear bytes a KB o MB
   */
  public formatearBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
