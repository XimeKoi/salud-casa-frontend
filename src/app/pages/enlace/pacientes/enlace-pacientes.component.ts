// src/app/pages/enlace/pacientes/enlace-pacientes.component.ts

import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { EnlaceService, EnfermeraResumen } from '../../../services/enlace.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';
import { descomponerDireccion, normalizarCalleKey, normalizarTextoPlano, compararNumeroCasa } from '../../../utils/direccion.util';

export interface BarraSegmentoPaciente {
  key: string;
  label: string;
  count: number;
  pct: number;
  color: string;
}

export interface NotaEnlacePaciente {
  prioritario: boolean;
  nota: string;
  fechaActualizacion: string;
}

const STORAGE_NOTAS_KEY = 'cuidalia_enlace_notas_pacientes_v1';

@Component({
  selector: 'app-enlace-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './enlace-pacientes.component.html',
  styleUrls: ['./enlace-pacientes.component.scss']
})
export class EnlacePacientesComponent implements OnInit {
  enfermeras: EnfermeraResumen[] = [];
  idEnfermeraSeleccionada: number = 1;
  enfermeraActual: EnfermeraResumen | null = null;

  // Alcance: padrón de una enfermera vs búsqueda global en todo el distrito
  modoAlcance: 'enfermera' | 'global' = 'enfermera';
  globalSearchTerm: string = '';
  resultadosGlobales: any[] = [];
  totalPacientesDistritoIndexados: number = 0;

  todosLosPacientes: any[] = [];
  pacientesFiltrados: any[] = [];
  loading: boolean = true;

  // Selector buscable de enfermera & panel de filtros avanzados
  pickerAbierto: boolean = false;
  busquedaPicker: string = '';
  filtrosAvanzadosAbiertos: boolean = false;

  // Modos de vista y densidad
  vistaModo: 'tabla' | 'tarjetas' = 'tabla';
  densidadTabla: 'comoda' | 'compacta' = 'comoda';

  // Paginación
  paginaActual: number = 1;
  pageSize: number = 15;
  pageSizes: number[] = [12, 15, 25, 50, 100];
  Math = Math;

  // Filtros avanzados
  searchTerm: string = '';
  filtroPrograma: string = 'todos';
  filtroEstatus: string = 'todos';
  filtroColonia: string = 'todas';
  filtroCalle: string = 'todas';
  soloConTelefono: boolean = false;
  soloPrioritarios: boolean = false;
  soloConReferencias: boolean = false;
  soloSinGps: boolean = false;
  ordenPacientes: 'nombre' | 'colonia' | 'estatus' | 'programa' = 'nombre';
  ordenAsc: boolean = true;

  // Selección múltiple (Batch)
  pacientesSeleccionadosIds: Set<string> = new Set<string>();

  // Notas y banderas de supervisión persistidas localmente
  notasSupervision: Record<string, NotaEnlacePaciente> = {};
  notaBorrador: string = '';

  // Feedback toast
  copiadoMensaje: string = '';
  private copyTimeout: any = null;

  // Drawer lateral deslizante de expediente
  pacienteSeleccionado: any = null;
  mostrarDrawerPaciente: boolean = false;
  mapaEmbedUrl: SafeResourceUrl | null = null;

  get enVistaDistrital(): boolean {
    return this.router.url.startsWith('/distrital');
  }

  get rutaBase(): string {
    return this.enVistaDistrital ? '/distrital' : '/enlace';
  }

  constructor(
    private enlaceService: EnlaceService,
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {
    this.cargarNotasLocales();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.pickerAbierto && !target.closest('.nurse-picker-wrap')) {
      this.pickerAbierto = false;
    }
    if (this.filtrosAvanzadosAbiertos && !target.closest('.adv-filters-wrap')) {
      this.filtrosAvanzadosAbiertos = false;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.mostrarDrawerPaciente) this.cerrarDrawer();
      else if (this.pickerAbierto) this.pickerAbierto = false;
      else if (this.filtrosAvanzadosAbiertos) this.filtrosAvanzadosAbiertos = false;
    } else if (this.mostrarDrawerPaciente) {
      const tag = (event.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'textarea' || tag === 'input') return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        this.navegarPacienteDrawer(1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.navegarPacienteDrawer(-1);
      }
    }
  }

  ngOnInit(): void {
    this.enlaceService.getEnfermeras().subscribe(enfs => {
      this.enfermeras = enfs || [];
      this.totalPacientesDistritoIndexados = this.enfermeras.reduce((s, e) => s + (e.totalPacientes || 0), 0);

      this.route.queryParams.subscribe(params => {
        const enfParam = params['enfermera'];
        if (enfParam) {
          this.idEnfermeraSeleccionada = Number(enfParam);
        } else if (this.enfermeras.length > 0) {
          this.idEnfermeraSeleccionada = this.enfermeras[0].id;
        }
        this.cargarPacientes();
      });
    });
  }

  cargarDatos(forzar: boolean = false): void {
    if (forzar) {
      this.enlaceService.limpiarCache();
      this.enlaceService.getEnfermeras().subscribe(enfs => {
        this.enfermeras = enfs || [];
        this.cargarPacientes();
      });
    } else {
      this.cargarPacientes();
    }
  }

  cargarPacientes(): void {
    this.loading = true;
    const id = Number(this.idEnfermeraSeleccionada) || 1;
    this.enfermeraActual = this.enfermeras.find(e => e.id === id) || null;
    this.filtroColonia = 'todas';
    this.pacientesSeleccionadosIds.clear();

    this.enlaceService.getPacientesPorEnfermera(id).subscribe({
      next: (pacs) => {
        this.todosLosPacientes = pacs || [];
        this.aplicarFiltros();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ============================================
  // CAMBIO DE ALCANCE: ENFERMERA vs BÚSQUEDA GLOBAL
  // ============================================
  cambiarModoAlcance(modo: 'enfermera' | 'global'): void {
    this.modoAlcance = modo;
    this.pacientesSeleccionadosIds.clear();
    if (modo === 'global') {
      if (!this.globalIndexPrecargado) {
        this.precargarIndiceGlobal();
      } else {
        this.ejecutarBusquedaGlobal();
      }
    }
  }

  private globalIndexPrecargado = false;
  private precargandoGlobal = false;

  private async precargarIndiceGlobal(): Promise<void> {
    if (this.precargandoGlobal) return;
    this.precargandoGlobal = true;
    try {
      await Promise.all(
        this.enfermeras.map(enf => this.enlaceService.obtenerPacientesRespaldoAsync(enf.id).catch(() => []))
      );
      this.globalIndexPrecargado = true;
      if (this.modoAlcance === 'global' && this.normalizarTexto(this.globalSearchTerm).length >= 2) {
        this.ejecutarBusquedaGlobal();
      }
      this.cdr.detectChanges();
    } finally {
      this.precargandoGlobal = false;
    }
  }

  private normalizarTexto(txt: string | undefined): string {
    return (txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  get filtrosAvanzadosActivosCount(): number {
    let n = 0;
    if (this.filtroColonia !== 'todas') n++;
    if (this.filtroCalle !== 'todas') n++;
    if (this.filtroPrograma !== 'todos') n++;
    if (this.soloPrioritarios) n++;
    if (this.soloConTelefono) n++;
    if (this.soloConReferencias) n++;
    if (this.soloSinGps) n++;
    return n;
  }

  ejecutarBusquedaGlobal(): void {
    const q = this.normalizarTexto(this.globalSearchTerm);
    if (q.length < 2) {
      this.resultadosGlobales = [];
      return;
    }

    const matches: any[] = [];
    const maxResults = 250;

    for (const enf of this.enfermeras) {
      const lista = this.enlaceService.obtenerPacientesRespaldo(enf.id) || [];
      for (const raw of lista) {
        const nom = (raw.nombreCompleto || `${raw.nombre || ''} ${raw.apellidoPaterno || ''} ${raw.apellidoMaterno || ''}`).trim();
        const dir = raw.direccion || `${raw.calle || ''} ${raw.numeroExt || ''}`;
        const col = raw.colonia || '';
        const tel = raw.telefono || raw.telefonoCelular || raw.telefonoFijo || '';
        const curp = raw.curp || '';

        if (
          this.normalizarTexto(nom).includes(q) ||
          this.normalizarTexto(dir).includes(q) ||
          this.normalizarTexto(col).includes(q) ||
          this.normalizarTexto(tel).includes(q) ||
          this.normalizarTexto(curp).includes(q)
        ) {
          matches.push({
            ...raw,
            nombreCompleto: nom || 'Sin nombre',
            direccion: dir || 'Sin dirección',
            colonia: col,
            telefono: tel || 'Sin teléfono',
            programa: raw.programa || 'PAM',
            estatus: raw.estatus || 'PENDIENTE',
            enfermeraId: enf.id,
            enfermeraNombre: enf.nombre_completo,
            enfermeraZona: enf.zona,
            enfermeraZs: enf.zs
          });
          if (matches.length >= maxResults) break;
        }
      }
      if (matches.length >= maxResults) break;
    }

    this.resultadosGlobales = matches;
  }

  irAEnfermeraDesdeGlobal(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    this.modoAlcance = 'enfermera';
    this.idEnfermeraSeleccionada = p.enfermeraId;
    this.searchTerm = p.nombreCompleto || '';
    this.filtroEstatus = 'todos';
    this.filtroPrograma = 'todos';
    this.filtroColonia = 'todas';
    this.filtroCalle = 'todas';
    this.cargarPacientes();
  }

  // ============================================
  // SELECTOR BUSCABLE DE ENFERMERA & NAVEGACIÓN
  // ============================================
  togglePicker(): void {
    this.pickerAbierto = !this.pickerAbierto;
    if (this.pickerAbierto) this.busquedaPicker = '';
  }

  get enfermerasPickerFiltradas(): EnfermeraResumen[] {
    const q = this.normalizarTexto(this.busquedaPicker);
    if (!q) return this.enfermeras;
    return this.enfermeras.filter(e =>
      this.normalizarTexto(e.nombre_completo).includes(q) ||
      this.normalizarTexto(e.zona).includes(q) ||
      `zs ${e.zs}`.includes(q) ||
      (e.id_interno && this.normalizarTexto(e.id_interno).includes(q)) ||
      (e.username && this.normalizarTexto(e.username).includes(q))
    );
  }

  get indiceEnfermeraActual(): number {
    return this.enfermeras.findIndex(e => e.id === Number(this.idEnfermeraSeleccionada));
  }

  navegarEnfermera(delta: number): void {
    if (!this.enfermeras.length) return;
    const idx = this.indiceEnfermeraActual;
    const nextIdx = (idx + delta + this.enfermeras.length) % this.enfermeras.length;
    this.seleccionarEnfermera(this.enfermeras[nextIdx].id);
  }

  seleccionarEnfermera(id: number): void {
    this.idEnfermeraSeleccionada = id;
    this.pickerAbierto = false;
    this.busquedaPicker = '';
    this.searchTerm = '';
    this.filtroPrograma = 'todos';
    this.filtroEstatus = 'todos';
    this.filtroColonia = 'todas';
    this.soloConTelefono = false;
    this.soloPrioritarios = false;
    this.soloConReferencias = false;
    this.soloSinGps = false;
    this.cargarPacientes();
  }

  // ============================================
  // NOTAS Y PRIORIDAD DE SUPERVISIÓN (LOCALSTORAGE)
  // ============================================
  private cargarNotasLocales(): void {
    try {
      const raw = localStorage.getItem(STORAGE_NOTAS_KEY);
      if (raw) this.notasSupervision = JSON.parse(raw) || {};
    } catch {
      this.notasSupervision = {};
    }
  }

  private guardarNotasLocales(): void {
    try {
      localStorage.setItem(STORAGE_NOTAS_KEY, JSON.stringify(this.notasSupervision));
    } catch {}
  }

  getClavePaciente(p: any): string {
    return `${p?.enfermeraId || this.idEnfermeraSeleccionada}_${p?.id || p?.nombreCompleto}`;
  }

  esPrioritario(p: any): boolean {
    return Boolean(this.notasSupervision[this.getClavePaciente(p)]?.prioritario);
  }

  obtenerNotaPaciente(p: any): string {
    return this.notasSupervision[this.getClavePaciente(p)]?.nota || '';
  }

  togglePrioritario(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    const key = this.getClavePaciente(p);
    const actual = this.notasSupervision[key] || { prioritario: false, nota: '', fechaActualizacion: '' };
    actual.prioritario = !actual.prioritario;
    actual.fechaActualizacion = new Date().toISOString();
    this.notasSupervision[key] = actual;
    this.guardarNotasLocales();
    this.mostrarToast(actual.prioritario ? 'Marcado para seguimiento prioritario' : 'Retirado de seguimiento prioritario');
    if (this.soloPrioritarios) this.aplicarFiltros();
  }

  guardarNotaDrawer(): void {
    if (!this.pacienteSeleccionado) return;
    const key = this.getClavePaciente(this.pacienteSeleccionado);
    const actual = this.notasSupervision[key] || { prioritario: false, nota: '', fechaActualizacion: '' };
    actual.nota = (this.notaBorrador || '').trim();
    actual.fechaActualizacion = new Date().toISOString();
    if (actual.nota) actual.prioritario = true;
    this.notasSupervision[key] = actual;
    this.guardarNotasLocales();
    this.mostrarToast('Nota de supervisión guardada');
  }

  get totalPrioritariosEnEnfermera(): number {
    return this.todosLosPacientes.filter(p => this.esPrioritario(p) || !!this.obtenerNotaPaciente(p)).length;
  }

  // ============================================
  // CLASIFICACIÓN PRECISA, COLONIAS Y MÉTRICAS
  // ============================================
  clasificarEstatus(estatus: string): 'VISITADO' | 'PENDIENTE' | 'NO_LOCALIZADO' | 'RECHAZO' | 'CAMBIO' | 'FINADO' {
    const e = (estatus || '').toUpperCase().trim();
    if (e.includes('VISITADO') || e.includes('COMPLETAD')) return 'VISITADO';
    if (e.includes('RECHAZO') || e.includes('NO QUISO')) return 'RECHAZO';
    if (e.includes('CAMBIO')) return 'CAMBIO';
    if (e.includes('FINADO') || e.includes('DEFUNC')) return 'FINADO';
    if (e.includes('NO LOCALIZADO') || e.includes('INCIDENCIA') || e.includes('NO SE ENCONTR')) return 'NO_LOCALIZADO';
    return 'PENDIENTE';
  }

  contarPorEstatus(est: string): number {
    if (est === 'todos') return this.todosLosPacientes.length;
    if (est === 'NO_ENCONTRADA') return this.totalSinUbicacion;
    return this.todosLosPacientes.filter(p => this.clasificarEstatus(p.estatus) === est).length;
  }

  get segmentosBarraEstatus(): BarraSegmentoPaciente[] {
    const total = this.todosLosPacientes.length || 1;
    const defs = [
      { key: 'VISITADO', label: 'Visitados', color: '#10B981' },
      { key: 'PENDIENTE', label: 'Pendientes', color: '#F59E0B' },
      { key: 'NO_LOCALIZADO', label: 'No Localizados', color: '#E11D48' },
      { key: 'RECHAZO', label: 'Rechazos', color: '#8B5CF6' },
      { key: 'CAMBIO', label: 'Cambio Dom.', color: '#0284C7' },
      { key: 'FINADO', label: 'Finados', color: '#64748B' }
    ];
    return defs.map(d => {
      const count = this.contarPorEstatus(d.key);
      return { ...d, count, pct: Math.round((count / total) * 1000) / 10 };
    }).filter(s => s.count > 0);
  }

  get coloniasConConteo(): { nombre: string; count: number }[] {
    const map = new Map<string, number>();
    this.todosLosPacientes.forEach(p => {
      if (p.colonia && p.colonia.trim()) {
        const key = p.colonia.trim().toUpperCase();
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([nombre, count]) => ({ nombre, count }))
      .sort((a, b) => b.count - a.count || a.nombre.localeCompare(b.nombre));
  }

  get topColoniasChips(): { nombre: string; count: number }[] {
    return this.coloniasConConteo.slice(0, 6);
  }

  get porcentajeAvanceEnfermera(): number {
    if (this.todosLosPacientes.length > 0) {
      const vis = this.contarPorEstatus('VISITADO');
      return Math.round((vis / this.todosLosPacientes.length) * 100);
    }
    return this.enfermeraActual?.progresoPct || 0;
  }

  get totalPam(): number {
    return this.todosLosPacientes.filter(p => (p.programa || 'PAM').toUpperCase() === 'PAM').length;
  }

  get totalPcd(): number {
    return this.todosLosPacientes.filter(p => (p.programa || '').toUpperCase() === 'PCD').length;
  }

  esDireccionNoEncontrada(p: any): boolean {
    if (!p) return false;
    if (!p.lat || !p.lng || Number(p.lat) === 0 || Number(p.lng) === 0) return true;
    const dir = ((p.direccion || '') + ' ' + (p.colonia || '')).toLowerCase();
    return dir.includes('no encontrada') || dir.includes('no encontrado');
  }

  get totalSinUbicacion(): number {
    return this.todosLosPacientes.filter(p => this.esDireccionNoEncontrada(p)).length;
  }

  get totalGeorreferenciados(): number {
    return Math.max(0, this.todosLosPacientes.length - this.totalSinUbicacion);
  }

  get tieneFiltrosActivos(): boolean {
    return !!(
      (this.searchTerm && this.searchTerm.trim()) ||
      this.filtroPrograma !== 'todos' ||
      this.filtroEstatus !== 'todos' ||
      this.filtroColonia !== 'todas' ||
      this.soloConTelefono ||
      this.soloPrioritarios ||
      this.soloConReferencias
    );
  }

  // ============================================
  // FILTROS, ORDENAMIENTO Y PAGINACIÓN
  // ============================================
  cambiarEstatus(est: string): void {
    this.filtroEstatus = est;
    this.aplicarFiltros();
  }

  get callesConConteo(): { key: string; label: string; count: number }[] {
    const map = new Map<string, { label: string; count: number }>();
    for (const p of this.todosLosPacientes) {
      if (this.filtroColonia !== 'todas') {
        const col = (p.colonia || '').trim().toUpperCase();
        if (col !== this.filtroColonia) continue;
      }
      const info = descomponerDireccion(p);
      if (!info.calleNormalizada) continue;
      const prev = map.get(info.calleNormalizada);
      if (prev) prev.count++;
      else map.set(info.calleNormalizada, { label: info.calle, count: 1 });
    }
    return Array.from(map.entries())
      .map(([key, val]) => ({ key, label: val.label, count: val.count }))
      .sort((a, b) => a.label.localeCompare(b.label, 'es'));
  }

  seleccionarColoniaChip(colonia: string): void {
    this.filtroColonia = this.filtroColonia === colonia ? 'todas' : colonia;
    this.filtroCalle = 'todas';
    this.aplicarFiltros();
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroPrograma = 'todos';
    this.filtroEstatus = 'todos';
    this.filtroColonia = 'todas';
    this.filtroCalle = 'todas';
    this.soloConTelefono = false;
    this.soloPrioritarios = false;
    this.soloConReferencias = false;
    this.soloSinGps = false;
    this.ordenPacientes = 'nombre';
    this.ordenAsc = true;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    const term = this.normalizarTexto(this.searchTerm);
    const termPlano = normalizarTextoPlano(this.searchTerm);
    const termCalle = normalizarCalleKey(this.searchTerm);
    const hayFiltroCalle = this.filtroCalle !== 'todas';

    const lista = this.todosLosPacientes.filter(p => {
      const info = descomponerDireccion(p);
      const matchText = !term ||
        this.normalizarTexto(p.nombreCompleto).includes(term) ||
        this.normalizarTexto(p.curp).includes(term) ||
        this.normalizarTexto(p.colonia).includes(term) ||
        this.normalizarTexto(p.telefono).includes(term) ||
        (termPlano.length > 0 && info.calleNormalizada.includes(termPlano)) ||
        (termCalle.length > 0 && info.calleNormalizada.includes(termCalle));

      const prog = (p.programa || 'PAM').toUpperCase();
      const matchProg = this.filtroPrograma === 'todos' || prog === this.filtroPrograma;

      const col = (p.colonia || '').trim().toUpperCase();
      const matchColonia = this.filtroColonia === 'todas' || col === this.filtroColonia;

      const matchCalle = !hayFiltroCalle || info.calleNormalizada === this.filtroCalle;

      let matchEst = true;
      if (this.filtroEstatus === 'NO_ENCONTRADA') {
        matchEst = this.esDireccionNoEncontrada(p);
      } else if (this.filtroEstatus !== 'todos') {
        matchEst = this.clasificarEstatus(p.estatus) === this.filtroEstatus;
      }

      const matchTel = !this.soloConTelefono || this.tieneTelefonoValido(p);
      const matchPrio = !this.soloPrioritarios || this.esPrioritario(p) || !!this.obtenerNotaPaciente(p);
      const matchRefs = !this.soloConReferencias || !!this.getReferenciasLimpia(p);
      const matchSinGps = !this.soloSinGps || this.esDireccionNoEncontrada(p);

      return matchText && matchProg && matchColonia && matchCalle && matchEst && matchTel && matchPrio && matchRefs && matchSinGps;
    });

    const dir = this.ordenAsc ? 1 : -1;
    if (hayFiltroCalle || termCalle.length >= 2) {
      lista.sort((a, b) => {
        const infoA = descomponerDireccion(a);
        const infoB = descomponerDireccion(b);
        const cmpCalle = infoA.calleNormalizada.localeCompare(infoB.calleNormalizada, 'es');
        if (cmpCalle !== 0) return cmpCalle;
        return compararNumeroCasa(infoA.numero, infoB.numero);
      });
    } else {
      lista.sort((a, b) => {
        if (this.ordenPacientes === 'nombre') {
          return (a.nombreCompleto || '').localeCompare(b.nombreCompleto || '') * dir;
        } else if (this.ordenPacientes === 'colonia') {
          return (a.colonia || '').localeCompare(b.colonia || '') * dir;
        } else if (this.ordenPacientes === 'estatus') {
          return (a.estatus || '').localeCompare(b.estatus || '') * dir;
        } else if (this.ordenPacientes === 'programa') {
          return (a.programa || '').localeCompare(b.programa || '') * dir;
        }
        return 0;
      });
    }

    this.pacientesFiltrados = lista;
  }

  get totalPaginas(): number {
    return Math.ceil(this.pacientesFiltrados.length / this.pageSize) || 1;
  }

  get pacientesPaginados(): any[] {
    const start = (this.paginaActual - 1) * this.pageSize;
    return this.pacientesFiltrados.slice(start, start + this.pageSize);
  }

  cambiarPageSize(size: any): void {
    this.pageSize = Number(size);
    this.paginaActual = 1;
  }

  cambiarPagina(pag: number): void {
    if (pag >= 1 && pag <= this.totalPaginas) {
      this.paginaActual = pag;
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  get paginasVisibles(): number[] {
    const maxVisible = 5;
    let start = Math.max(1, this.paginaActual - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPaginas, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }

  // ============================================
  // SELECCIÓN MÚLTIPLE & ACCIONES EN LOTE
  // ============================================
  isPacienteSeleccionado(p: any): boolean {
    return this.pacientesSeleccionadosIds.has(this.getClavePaciente(p));
  }

  toggleSeleccionPaciente(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    const key = this.getClavePaciente(p);
    if (this.pacientesSeleccionadosIds.has(key)) {
      this.pacientesSeleccionadosIds.delete(key);
    } else {
      this.pacientesSeleccionadosIds.add(key);
    }
  }

  get todosEnPaginaSeleccionados(): boolean {
    return this.pacientesPaginados.length > 0 &&
      this.pacientesPaginados.every(p => this.isPacienteSeleccionado(p));
  }

  toggleSeleccionarPagina(event: any): void {
    const checked = event.target.checked;
    this.pacientesPaginados.forEach(p => {
      const key = this.getClavePaciente(p);
      if (checked) this.pacientesSeleccionadosIds.add(key);
      else this.pacientesSeleccionadosIds.delete(key);
    });
  }

  get pacientesSeleccionadosLista(): any[] {
    return this.pacientesFiltrados.filter(p => this.pacientesSeleccionadosIds.has(this.getClavePaciente(p)));
  }

  limpiarSeleccion(): void {
    this.pacientesSeleccionadosIds.clear();
  }

  marcarSeleccionadosPrioritarios(): void {
    const lista = this.pacientesSeleccionadosLista;
    if (!lista.length) return;
    lista.forEach(p => {
      const key = this.getClavePaciente(p);
      const actual = this.notasSupervision[key] || { prioritario: false, nota: '', fechaActualizacion: '' };
      actual.prioritario = true;
      actual.fechaActualizacion = new Date().toISOString();
      this.notasSupervision[key] = actual;
    });
    this.guardarNotasLocales();
    this.mostrarToast(`${lista.length} paciente(s) marcados como prioritarios`);
  }

  enviarSeleccionadosPorWhatsApp(): void {
    const lista = this.pacientesSeleccionadosLista;
    if (!lista.length) return;
    const tel = this.enfermeraActual?.telefono;
    const enfNom = this.enfermeraActual?.nombre_completo || 'Enfermera';

    const itemsTexto = lista.slice(0, 15).map((p, i) =>
      `${i + 1}. *${p.nombreCompleto}* (${p.estatus}) — ${this.getDireccionLimpia(p)}${p.colonia ? ', ' + p.colonia : ''}${this.tieneTelefonoValido(p) ? ' • Tel: ' + p.telefono : ''}`
    ).join('\n');

    const extra = lista.length > 15 ? `\n...y ${lista.length - 15} pacientes más.` : '';
    const mensaje = `Hola ${enfNom}, desde Supervisión Enlace te comparto seguimiento prioritario de ${lista.length} paciente(s):\n\n${itemsTexto}${extra}`;

    if (tel) {
      const clean = tel.replace(/\D/g, '');
      const finalTel = clean.length === 10 ? `52${clean}` : clean;
      window.open(`https://wa.me/${finalTel}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener,noreferrer');
    } else {
      this.copiarDato(mensaje, 'Lista de pacientes para WhatsApp');
    }
  }

  // ============================================
  // DRAWER LATERAL DE EXPEDIENTE
  // ============================================
  verDetallePaciente(p: any): void {
    this.pacienteSeleccionado = p;
    this.notaBorrador = this.obtenerNotaPaciente(p);
    this.actualizarMapaDrawer(p);
    this.mostrarDrawerPaciente = true;
    this.cdr.detectChanges();
  }

  private actualizarMapaDrawer(p: any): void {
    const lat = Number(p?.lat);
    const lng = Number(p?.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
      const url = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
      this.mapaEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    } else {
      this.mapaEmbedUrl = null;
    }
  }

  get indicePacienteEnLista(): number {
    if (!this.pacienteSeleccionado) return -1;
    const lista = this.modoAlcance === 'global' ? this.resultadosGlobales : this.pacientesFiltrados;
    return lista.indexOf(this.pacienteSeleccionado);
  }

  get totalListaDrawer(): number {
    return this.modoAlcance === 'global' ? this.resultadosGlobales.length : this.pacientesFiltrados.length;
  }

  navegarPacienteDrawer(delta: number): void {
    const lista = this.modoAlcance === 'global' ? this.resultadosGlobales : this.pacientesFiltrados;
    if (!lista.length) return;
    const idx = this.indicePacienteEnLista;
    if (idx === -1) return;
    const nextIdx = (idx + delta + lista.length) % lista.length;
    this.verDetallePaciente(lista[nextIdx]);
  }

  cerrarDrawer(): void {
    this.mostrarDrawerPaciente = false;
    this.pacienteSeleccionado = null;
    this.mapaEmbedUrl = null;
    this.cdr.detectChanges();
  }

  enviarWhatsAppEnfermeraSobrePaciente(p: any): void {
    const enf = this.enfermeras.find(e => e.id === (p.enfermeraId || this.idEnfermeraSeleccionada)) || this.enfermeraActual;
    const tel = enf?.telefono || '';
    const nota = this.obtenerNotaPaciente(p);
    const texto = `Hola ${enf?.nombre_completo || 'Enfermera'}, desde Supervisión Enlace te consulto sobre el paciente *${p.nombreCompleto}* (${p.estatus}) ubicado en ${this.getDireccionLimpia(p)}${p.colonia ? ', ' + p.colonia : ''}.${nota ? ' Nota: ' + nota : ''}`;
    if (tel) {
      const clean = tel.replace(/\D/g, '');
      const finalTel = clean.length === 10 ? `52${clean}` : clean;
      window.open(`https://wa.me/${finalTel}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer');
    } else {
      this.copiarDato(texto, 'Mensaje de seguimiento');
    }
  }

  // ============================================
  // ACCIONES DE CONTACTO, MAPA Y EXPORTACIÓN
  // ============================================
  verEnMapa(idEnf?: number): void {
    sessionStorage.setItem('enlace_enfermera_mapa', String(idEnf || this.idEnfermeraSeleccionada));
    this.router.navigate(['/dashboard']);
  }

  verRendimientoEnfermera(): void {
    this.router.navigate([`${this.rutaBase}/rendimiento`], { queryParams: { enfermera: this.idEnfermeraSeleccionada } });
  }

  abrirWhatsAppEnfermera(): void {
    const tel = this.enfermeraActual?.telefono;
    if (!tel) return;
    const numLimpio = tel.replace(/\D/g, '');
    const telFinal = numLimpio.length === 10 ? `52${numLimpio}` : numLimpio;
    const texto = encodeURIComponent(`Hola ${this.enfermeraActual?.nombre_completo || 'Enfermera'}, te contacto desde la Supervisión Enlace respecto a tu padrón de pacientes.`);
    window.open(`https://wa.me/${telFinal}?text=${texto}`, '_blank', 'noopener,noreferrer');
  }

  obtenerPrimerTelefono(telRaw: string | undefined): string {
    if (!telRaw) return '';
    const lower = telRaw.toLowerCase();
    if (lower.includes('sin ')) return '';
    const first = telRaw.split(/[,;/]/)[0] || '';
    const digits = first.replace(/\D/g, '');
    return digits.length >= 7 ? digits : '';
  }

  tieneTelefonoValido(p: any): boolean {
    return !!this.obtenerPrimerTelefono(p?.telefono);
  }

  abrirWhatsAppPaciente(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    const digits = this.obtenerPrimerTelefono(p?.telefono);
    if (!digits) return;
    const telFinal = digits.length === 10 ? `52${digits}` : digits;
    const texto = encodeURIComponent(`Hola ${p.nombreCompleto || ''}, nos comunicamos del programa Salud Casa por Casa respecto a su visita domiciliaria.`);
    window.open(`https://wa.me/${telFinal}?text=${texto}`, '_blank', 'noopener,noreferrer');
  }

  abrirGoogleMapsPaciente(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    if (p.lat && p.lng && Number(p.lat) !== 0 && Number(p.lng) !== 0) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`, '_blank', 'noopener,noreferrer');
    } else {
      const query = encodeURIComponent(`${p.direccion || ''} ${p.colonia || ''} LEON GUANAJUATO`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
    }
  }

  copiarDato(valor: string | undefined, etiqueta: string, event?: Event): void {
    if (event) event.stopPropagation();
    if (!valor) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(valor);
    }
    this.mostrarToast(`${etiqueta} copiado al portapapeles`);
  }

  mostrarToast(msg: string): void {
    this.copiadoMensaje = msg;
    if (this.copyTimeout) clearTimeout(this.copyTimeout);
    this.copyTimeout = setTimeout(() => {
      this.copiadoMensaje = '';
    }, 2500);
  }

  exportandoPadronCompleto: boolean = false;

  async exportarPadronCompleto(): Promise<void> {
    if (this.exportandoPadronCompleto) return;
    this.exportandoPadronCompleto = true;
    this.cdr.detectChanges();
    try {
      await this.enlaceService.exportarPadronMaestroCompletoExcel();
    } finally {
      this.exportandoPadronCompleto = false;
      this.cdr.detectChanges();
    }
  }

  private construirFilasExcelPacientes(origen: any[]): Record<string, any>[] {
    const enfNom = this.enfermeraActual?.nombre_completo || 'Distrito';
    const enfZona = this.enfermeraActual?.zona || '';
    const enfZs = this.enfermeraActual?.zs || '';

    return origen.map((p, idx) => {
      const dir = descomponerDireccion(p);
      const discaps = this.getDiscapacidades(p);
      return {
        'No.': idx + 1,
        'ID Paciente': p.id || '',
        'No. Padrón': p.numero || '',
        'Nombre del Beneficiario': p.nombreCompleto || p.nombre || '',
        'Programa': p.programa || 'PAM',
        'Estatus de Visita': p.estatus || 'PENDIENTE',
        'Número de Visita': p.numeroVisita || p.numVisita || '',
        'Finado': p.finado ? 'SÍ' : 'NO',
        'Fecha Visita': p.fechaVisita || '',
        'Prioritario Enlace': this.esPrioritario(p) ? 'SÍ' : 'NO',
        'Nota Supervisión': this.obtenerNotaPaciente(p) || '',
        'Teléfono': p.telefono || 'Sin registro',
        'Teléfono Celular': p.telefonoCelular || '',
        'Teléfono Fijo': p.telefonoFijo || '',
        'CURP': p.curp || '',
        'Calle': dir.calle || p.calle || '',
        'Número': dir.numero || p.numeroExterior || '',
        'Colonia': dir.colonia || p.colonia || '',
        'Código Postal': dir.codigoPostal || p.codigoPostal || '',
        'Municipio': p.municipio || 'LEON, GUANAJUATO',
        'Dirección Completa': p.direccion || '',
        'Referencias': dir.referencias || this.getReferenciasLimpia(p),
        'Georreferenciado': this.esDireccionNoEncontrada(p) ? 'SIN UBICACIÓN GPS' : 'EN MAPA',
        'Latitud': (p.lat && Number(p.lat) !== 0) ? p.lat : '',
        'Longitud': (p.lng && Number(p.lng) !== 0) ? p.lng : '',
        'Coordenadas GPS': (p.lat && p.lng && Number(p.lat) !== 0) ? `${p.lat}, ${p.lng}` : 'No disponible',
        'Discapacidades': discaps.length > 0 ? discaps.join(', ') : 'Ninguna',
        'Enfermera Asignada': p.enfermeraNombre || enfNom,
        'Zona Territorial': p.enfermeraZona || enfZona,
        'Zona de Supervisión': p.enfermeraZs ? `ZS ${p.enfermeraZs}` : (enfZs ? `ZS ${enfZs}` : '')
      };
    });
  }

  exportarPacienteIndividualExcel(p: any, event?: Event): void {
    if (event) event.stopPropagation();
    if (!p) return;
    const datosExcel = this.construirFilasExcelPacientes([p]);
    const nomSlug = (p.nombreCompleto || p.nombre || 'paciente')
      .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_');
    exportarAExcelProfesional(datosExcel, `Padron_Paciente_${nomSlug}`, 'Padrón Paciente');
  }

  exportarPacientesExcel(soloSeleccionados: boolean = false): void {
    const origen = soloSeleccionados
      ? this.pacientesSeleccionadosLista
      : (this.modoAlcance === 'global' ? this.resultadosGlobales : this.pacientesFiltrados);

    if (!origen || origen.length === 0) return;

    const enfNom = this.enfermeraActual?.nombre_completo || 'Distrito';
    const datosExcel = this.construirFilasExcelPacientes(origen);

    const slug = (this.modoAlcance === 'global' ? 'busqueda_global' : enfNom)
      .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_');
    exportarAExcelProfesional(datosExcel, `Padron_Pacientes_${slug}`, 'Padrón Pacientes');
  }

  // Helpers visuales
  getDiscapacidades(p: any): string[] {
    if (!p) return [];
    const list: string[] = [];
    if (p.discapacidadMotriz) list.push('Motriz');
    if (p.discapacidadVisual) list.push('Visual');
    if (p.discapacidadAuditiva) list.push('Auditiva');
    if (p.discapacidadIntelectual) list.push('Intelectual');
    if (p.discapacidadPsicosocial) list.push('Psicosocial');
    return list;
  }

  getDireccionLimpia(p: any): string {
    if (!p) return 'Domicilio sin especificar';
    if (p.calle) {
      const ext = p.numeroExt ? `#${p.numeroExt}` : '';
      const intN = p.numeroInt ? `Int. ${p.numeroInt}` : '';
      return [p.calle, ext, intN].filter(Boolean).join(' ').trim();
    }
    return (p.direccion || 'Domicilio sin especificar').split('|')[0].trim();
  }

  getReferenciasLimpia(p: any): string {
    if (!p) return '';
    if (p.referencias && p.referencias.trim()) return p.referencias.trim();
    if (p.direccion && p.direccion.includes('Refs.:')) {
      return p.direccion.split('Refs.:')[1].trim();
    }
    return '';
  }

  getClaseEstatus(estatus: string): string {
    const tipo = this.clasificarEstatus(estatus);
    if (tipo === 'VISITADO') return 'visitado';
    if (tipo === 'PENDIENTE') return 'pendiente';
    if (tipo === 'RECHAZO') return 'rechazo';
    if (tipo === 'CAMBIO') return 'cambio';
    if (tipo === 'FINADO') return 'finado';
    return 'incidencia';
  }

  getIconoEstatus(estatus: string): string {
    const tipo = this.clasificarEstatus(estatus);
    if (tipo === 'VISITADO') return 'fa-circle-check';
    if (tipo === 'PENDIENTE') return 'fa-clock';
    if (tipo === 'RECHAZO') return 'fa-ban';
    if (tipo === 'CAMBIO') return 'fa-truck-moving';
    if (tipo === 'FINADO') return 'fa-ribbon';
    return 'fa-triangle-exclamation';
  }

  getNivelColor(pct: number): 'ok' | 'mid' | 'low' {
    if (pct >= 65) return 'ok';
    if (pct >= 45) return 'mid';
    return 'low';
  }

  getIniciales(nombre: string): string {
    if (!nombre) return 'PA';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    return nombre.substring(0, 2).toUpperCase();
  }
}
