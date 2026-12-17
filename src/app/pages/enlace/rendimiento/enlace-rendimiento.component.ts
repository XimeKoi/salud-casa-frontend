// src/app/pages/enlace/rendimiento/enlace-rendimiento.component.ts

import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EnlaceService, EnfermeraResumen, ResumenGlobalEnlace } from '../../../services/enlace.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';
import Swal from 'sweetalert2';

export interface ResumenZS {
  zs: string;
  totalEnfermeras: number;
  totalPacientes: number;
  totalVisitados: number;
  totalPendientes: number;
  totalIncidencias: number;
  visitasHoy: number;
  metaDiaria: number;
  progresoPct: number;
}

export interface SegmentoDistribucion {
  key: string;
  label: string;
  count: number;
  pct: number;
  color: string;
  bgSoft: string;
  textDark: string;
  icon: string;
  dashArray: string;
  dashOffset: number;
}

@Component({
  selector: 'app-enlace-rendimiento',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './enlace-rendimiento.component.html',
  styleUrls: ['./enlace-rendimiento.component.scss']
})
export class EnlaceRendimientoComponent implements OnInit {
  enfermeras: EnfermeraResumen[] = [];
  resumenGlobal: ResumenGlobalEnlace | null = null;
  idEnfermeraSeleccionada: number | 'todas' = 'todas';
  enfermeraDetalle: EnfermeraResumen | null = null;
  loading: boolean = true;

  // Navegación visual & analítica
  vistaModo: 'tabla' | 'tarjetas' = 'tabla';
  panelAnaliticoTab: 'top' | 'bajos' | 'zonas' = 'top';

  // Selector buscable de enfermera
  pickerAbierto: boolean = false;
  busquedaPicker: string = '';

  // Filtros, búsqueda y orden
  busqueda: string = '';
  filtroZs: string = 'todas';
  filtroEstado: 'todos' | 'cumplida' | 'progreso' | 'bajos' | 'incidencias' = 'todos';
  ordenCampo: 'progreso' | 'nombre' | 'visitasHoy' | 'cumplimiento' | 'padron' | 'incidencias' = 'progreso';
  ordenAsc: boolean = false;

  // Paginación
  paginaActual: number = 1;
  pageSize: number = 8;
  pageSizeOptions: number[] = [8, 12, 20, 50];
  Math = Math;

  // Toast rápido
  toastMensaje: string = '';
  private toastTimeout: any = null;

  get enVistaDistrital(): boolean {
    return this.router.url.startsWith('/distrital');
  }

  get rutaBase(): string {
    return this.enVistaDistrital ? '/distrital' : '/enlace';
  }

  constructor(
    private enlaceService: EnlaceService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.pickerAbierto && !target.closest('.nurse-picker-container')) {
      this.pickerAbierto = false;
    }
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const enfParam = params['enfermera'];
      if (enfParam) {
        this.idEnfermeraSeleccionada = Number(enfParam);
      }
      this.cargarDatos();
    });
  }

  cargarDatos(forzarRecarga: boolean = false): void {
    this.loading = true;
    if (forzarRecarga) {
      this.enlaceService.limpiarCache();
    }

    this.enlaceService.getResumenGlobal().subscribe(res => {
      this.resumenGlobal = res;
    });

    this.enlaceService.getEnfermeras().subscribe({
      next: (data) => {
        this.enfermeras = data || [];
        this.actualizarEnfermeraSeleccionada();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ============================================
  // SELECTOR BUSCABLE DE ENFERMERA
  // ============================================
  togglePicker(): void {
    this.pickerAbierto = !this.pickerAbierto;
    if (this.pickerAbierto) {
      this.busquedaPicker = '';
    }
  }

  private normTxt(s: string | undefined): string {
    return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  get enfermerasPickerFiltradas(): EnfermeraResumen[] {
    const q = this.normTxt(this.busquedaPicker);
    if (!q) return this.enfermeras;
    return this.enfermeras.filter(e =>
      this.normTxt(e.nombre_completo).includes(q) ||
      this.normTxt(e.zona).includes(q) ||
      `zs ${e.zs}`.includes(q) ||
      (e.id_interno && this.normTxt(e.id_interno).includes(q)) ||
      (e.username && this.normTxt(e.username).includes(q))
    );
  }

  seleccionarEnfermera(id: number | 'todas'): void {
    this.idEnfermeraSeleccionada = id;
    this.pickerAbierto = false;
    this.busquedaPicker = '';
    this.actualizarEnfermeraSeleccionada();
    this.paginaActual = 1;
    if (id !== 'todas' && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onEnfermeraChange(): void {
    this.actualizarEnfermeraSeleccionada();
    this.paginaActual = 1;
  }

  private actualizarEnfermeraSeleccionada(): void {
    if (this.idEnfermeraSeleccionada === 'todas') {
      this.enfermeraDetalle = null;
    } else {
      this.enfermeraDetalle = this.enfermeras.find(e => e.id === Number(this.idEnfermeraSeleccionada)) || null;
    }
  }

  // ============================================
  // MÉTRICAS ANALÍTICAS & GRÁFICAS
  // ============================================
  get listaZSDisponibles(): string[] {
    const set = new Set<string>();
    this.enfermeras.forEach(e => {
      if (e.zs !== undefined && e.zs !== null && String(e.zs).trim() !== '') {
        set.add(String(e.zs));
      }
    });
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }

  get promedioEquipoPct(): number {
    if (!this.enfermeras.length) return 0;
    const sum = this.enfermeras.reduce((acc, e) => acc + (e.progresoPct || 0), 0);
    return Math.round(sum / this.enfermeras.length);
  }

  get porcentajeCumplimientoHoy(): number {
    if (this.enfermeraDetalle) {
      return this.enfermeraDetalle.metaDiaria > 0
        ? Math.min(100, Math.round((this.enfermeraDetalle.visitasHoy / this.enfermeraDetalle.metaDiaria) * 100))
        : 0;
    }
    const metaTotal = this.resumenGlobal?.metaTotalDiaria || (this.enfermeras.length * 15);
    const visitasHoy = this.resumenGlobal?.visitasHoyTotal || 0;
    return metaTotal > 0 ? Math.min(100, Math.round((visitasHoy / metaTotal) * 100)) : 0;
  }

  get visitasHoyValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.visitasHoy
      : (this.resumenGlobal?.visitasHoyTotal || 0);
  }

  get metaDiariaValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.metaDiaria
      : (this.resumenGlobal?.metaTotalDiaria || (this.enfermeras.length * 15));
  }

  get totalPacientesValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.totalPacientes
      : (this.resumenGlobal?.totalPacientes || 0);
  }

  get totalVisitadosValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.visitados
      : (this.resumenGlobal?.totalVisitados || 0);
  }

  get totalPendientesValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.pendientes
      : (this.resumenGlobal?.totalPendientes || 0);
  }

  get totalIncidenciasValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.incidencias
      : (this.resumenGlobal?.totalIncidencias || 0);
  }

  get totalRechazosValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.rechazos
      : (this.resumenGlobal?.totalRechazos || 0);
  }

  get totalCambiosValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.cambiosDomicilio
      : (this.resumenGlobal?.totalCambiosDomicilio || 0);
  }

  get totalFinadosValor(): number {
    return this.enfermeraDetalle
      ? this.enfermeraDetalle.finados
      : (this.resumenGlobal?.totalFinados || 0);
  }

  get porcentajeAvanceActual(): number {
    if (this.enfermeraDetalle) return this.enfermeraDetalle.progresoPct;
    return this.resumenGlobal?.porcentajeGlobal || 0;
  }

  get totalNovedadesValor(): number {
    return this.totalIncidenciasValor + this.totalRechazosValor + this.totalCambiosValor;
  }

  // Ranking Top 5 ordenado realmente por progreso y visitas hoy
  get enfermerasTop5(): EnfermeraResumen[] {
    return [...this.enfermeras]
      .sort((a, b) => (b.progresoPct - a.progresoPct) || (b.visitasHoy - a.visitasHoy))
      .slice(0, 5);
  }

  // Top 5 con menor avance (Atención prioritaria)
  get enfermerasBajoRendimiento(): EnfermeraResumen[] {
    return [...this.enfermeras]
      .sort((a, b) => (a.progresoPct - b.progresoPct) || (a.visitasHoy - b.visitasHoy))
      .slice(0, 5);
  }

  // Agrupación analítica por Zona de Supervisión (ZS)
  get resumenPorZS(): ResumenZS[] {
    const mapZs = new Map<string, ResumenZS>();
    this.enfermeras.forEach(e => {
      const key = String(e.zs || 'S/N');
      if (!mapZs.has(key)) {
        mapZs.set(key, {
          zs: key,
          totalEnfermeras: 0,
          totalPacientes: 0,
          totalVisitados: 0,
          totalPendientes: 0,
          totalIncidencias: 0,
          visitasHoy: 0,
          metaDiaria: 0,
          progresoPct: 0
        });
      }
      const grp = mapZs.get(key)!;
      grp.totalEnfermeras++;
      grp.totalPacientes += e.totalPacientes || 0;
      grp.totalVisitados += e.visitados || 0;
      grp.totalPendientes += e.pendientes || 0;
      grp.totalIncidencias += e.incidencias || 0;
      grp.visitasHoy += e.visitasHoy || 0;
      grp.metaDiaria += e.metaDiaria || 15;
    });

    const list = Array.from(mapZs.values());
    list.forEach(g => {
      g.progresoPct = g.totalPacientes > 0 ? Math.round((g.totalVisitados / g.totalPacientes) * 100) : 0;
    });
    return list.sort((a, b) => b.progresoPct - a.progresoPct);
  }

  // Segmentos para gráfica Donut SVG & barra apilada
  get segmentosDistribucion(): SegmentoDistribucion[] {
    const raw = [
      { key: 'visitados', label: 'Visitados', count: this.totalVisitadosValor, color: '#10B981', bgSoft: '#ECFDF5', textDark: '#047857', icon: 'fa-circle-check' },
      { key: 'pendientes', label: 'Pendientes', count: this.totalPendientesValor, color: '#F59E0B', bgSoft: '#FFFBEB', textDark: '#B45309', icon: 'fa-clock' },
      { key: 'incidencias', label: 'No Localizados / Inc.', count: this.totalIncidenciasValor, color: '#E11D48', bgSoft: '#FFF1F2', textDark: '#BE123C', icon: 'fa-triangle-exclamation' },
      { key: 'rechazos', label: 'Rechazos', count: this.totalRechazosValor, color: '#8B5CF6', bgSoft: '#F5F3FF', textDark: '#6D28D9', icon: 'fa-ban' },
      { key: 'cambios', label: 'Cambio Domicilio', count: this.totalCambiosValor, color: '#0284C7', bgSoft: '#F0F9FF', textDark: '#0369A1', icon: 'fa-truck-moving' },
      { key: 'finados', label: 'Finados', count: this.totalFinadosValor, color: '#64748B', bgSoft: '#F1F5F9', textDark: '#334155', icon: 'fa-ribbon' }
    ];

    const totalSum = raw.reduce((acc, s) => acc + s.count, 0) || 1;
    let cumulative = 0;

    return raw.map(s => {
      const pctExact = (s.count / totalSum) * 100;
      const pct = Math.round(pctExact * 10) / 10;
      const dashOffset = -cumulative;
      cumulative += pctExact;
      return {
        ...s,
        pct,
        dashArray: `${pctExact} ${100 - pctExact}`,
        dashOffset
      };
    });
  }

  diferenciaVsPromedio(enf: EnfermeraResumen): number {
    return (enf.progresoPct || 0) - this.promedioEquipoPct;
  }

  getPosicionRanking(enfId: number): number {
    const ordenadas = [...this.enfermeras].sort((a, b) => (b.progresoPct - a.progresoPct) || (b.visitasHoy - a.visitasHoy));
    const idx = ordenadas.findIndex(e => e.id === enfId);
    return idx >= 0 ? idx + 1 : 0;
  }

  // ============================================
  // FILTROS, ORDENAMIENTO Y PAGINACIÓN
  // ============================================
  get enfermerasFiltradas(): EnfermeraResumen[] {
    let list = [...this.enfermeras];

    if (this.idEnfermeraSeleccionada !== 'todas') {
      const e = list.find(item => item.id === Number(this.idEnfermeraSeleccionada));
      return e ? [e] : [];
    }

    if (this.filtroZs !== 'todas') {
      list = list.filter(e => String(e.zs) === this.filtroZs);
    }

    if (this.busqueda && this.busqueda.trim()) {
      const q = this.normTxt(this.busqueda);
      list = list.filter(e =>
        this.normTxt(e.nombre_completo).includes(q) ||
        this.normTxt(e.zona).includes(q) ||
        (e.id_interno && this.normTxt(e.id_interno).includes(q)) ||
        (e.telefono && e.telefono.includes(q)) ||
        (e.username && this.normTxt(e.username).includes(q))
      );
    }

    if (this.filtroEstado === 'cumplida') {
      list = list.filter(e => e.visitasHoy >= e.metaDiaria);
    } else if (this.filtroEstado === 'progreso') {
      list = list.filter(e => e.visitasHoy < e.metaDiaria && e.progresoPct >= 50);
    } else if (this.filtroEstado === 'bajos') {
      list = list.filter(e => e.progresoPct < 50);
    } else if (this.filtroEstado === 'incidencias') {
      list = list.filter(e => (e.incidencias || 0) > 0);
    }

    list.sort((a, b) => {
      if (this.ordenCampo === 'nombre') {
        return this.ordenAsc
          ? a.nombre_completo.localeCompare(b.nombre_completo)
          : b.nombre_completo.localeCompare(a.nombre_completo);
      }

      let valA = 0;
      let valB = 0;

      if (this.ordenCampo === 'progreso') {
        valA = a.progresoPct || 0;
        valB = b.progresoPct || 0;
      } else if (this.ordenCampo === 'visitasHoy') {
        valA = a.visitasHoy || 0;
        valB = b.visitasHoy || 0;
      } else if (this.ordenCampo === 'cumplimiento') {
        valA = a.metaDiaria ? (a.visitasHoy / a.metaDiaria) : 0;
        valB = b.metaDiaria ? (b.visitasHoy / b.metaDiaria) : 0;
      } else if (this.ordenCampo === 'padron') {
        valA = a.totalPacientes || 0;
        valB = b.totalPacientes || 0;
      } else if (this.ordenCampo === 'incidencias') {
        valA = a.incidencias || 0;
        valB = b.incidencias || 0;
      }

      if (valA < valB) return this.ordenAsc ? -1 : 1;
      if (valA > valB) return this.ordenAsc ? 1 : -1;
      return 0;
    });

    return list;
  }

  get totalPaginas(): number {
    return Math.ceil(this.enfermerasFiltradas.length / this.pageSize) || 1;
  }

  get enfermerasPaginadas(): EnfermeraResumen[] {
    const start = (this.paginaActual - 1) * this.pageSize;
    return this.enfermerasFiltradas.slice(start, start + this.pageSize);
  }

  get paginasVisibles(): number[] {
    const maxVisible = 5;
    let start = Math.max(1, this.paginaActual - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPaginas, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }

  get totalCumplidas(): number {
    return this.enfermeras.filter(e => e.visitasHoy >= e.metaDiaria).length;
  }

  get totalEnProgreso(): number {
    return this.enfermeras.filter(e => e.visitasHoy < e.metaDiaria && e.progresoPct >= 50).length;
  }

  get totalConIncidencias(): number {
    return this.enfermeras.filter(e => (e.incidencias || 0) > 0).length;
  }

  get totalBajoRendimiento(): number {
    return this.enfermeras.filter(e => e.progresoPct < 50).length;
  }

  cambiarPagina(pag: number): void {
    if (pag >= 1 && pag <= this.totalPaginas) {
      this.paginaActual = pag;
    }
  }

  cambiarPageSize(size: any): void {
    this.pageSize = Number(size);
    this.paginaActual = 1;
  }

  cambiarOrden(campo: 'progreso' | 'nombre' | 'visitasHoy' | 'cumplimiento' | 'padron' | 'incidencias'): void {
    if (this.ordenCampo === campo) {
      this.ordenAsc = !this.ordenAsc;
    } else {
      this.ordenCampo = campo;
      this.ordenAsc = campo === 'nombre';
    }
    this.paginaActual = 1;
  }

  setFiltroEstado(estado: 'todos' | 'cumplida' | 'progreso' | 'bajos' | 'incidencias'): void {
    this.filtroEstado = estado;
    this.idEnfermeraSeleccionada = 'todas';
    this.enfermeraDetalle = null;
    this.paginaActual = 1;
  }

  filtrarPorZS(zs: string): void {
    this.filtroZs = zs;
    this.idEnfermeraSeleccionada = 'todas';
    this.enfermeraDetalle = null;
    this.paginaActual = 1;
  }

  onBusquedaChange(): void {
    this.paginaActual = 1;
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.filtroZs = 'todas';
    this.filtroEstado = 'todos';
    this.idEnfermeraSeleccionada = 'todas';
    this.ordenCampo = 'progreso';
    this.ordenAsc = false;
    this.actualizarEnfermeraSeleccionada();
    this.paginaActual = 1;
  }

  // ============================================
  // ACCIONES OPERATIVAS & EXPORTACIÓN
  // ============================================
  exportandoPadronCompleto: boolean = false;

  async exportarPadronCompleto(): Promise<void> {
    if (this.exportandoPadronCompleto) return;
    this.exportandoPadronCompleto = true;
    try {
      await this.enlaceService.exportarPadronMaestroCompletoExcel();
    } finally {
      this.exportandoPadronCompleto = false;
    }
  }

  exportarRendimientoExcel(): void {
    const lista = this.enfermeraDetalle ? [this.enfermeraDetalle] : this.enfermerasFiltradas;
    if (!lista.length) return;

    const datosExcel = lista.map((e, idx) => ({
      'Pos.': idx + 1,
      'ID Interno': e.id_interno || `ENF-${e.id}`,
      'Enfermera': e.nombre_completo,
      'Zona Territorial': e.zona,
      'Zona Supervisión': `ZS ${e.zs}`,
      'Teléfono': e.telefono || 'No registrado',
      'Total Padrón': e.totalPacientes,
      'Visitados': e.visitados,
      '% Cobertura Padrón': `${e.progresoPct}%`,
      'Pendientes': e.pendientes,
      'Visitas Hoy': e.visitasHoy,
      'Meta Diaria': e.metaDiaria,
      '% Meta Hoy': `${Math.round((e.visitasHoy / (e.metaDiaria || 15)) * 100)}%`,
      'Incidencias / No Loc.': e.incidencias,
      'Rechazos': e.rechazos,
      'Cambio Domicilio': e.cambiosDomicilio,
      'Finados': e.finados,
      'Estatus Hoy': e.visitasHoy >= e.metaDiaria ? 'META CUMPLIDA' : 'EN RUTA'
    }));

    const sufijo = this.enfermeraDetalle
      ? this.enfermeraDetalle.nombre_completo.toLowerCase().replace(/[^a-z0-9]+/g, '_')
      : 'distrital';
    exportarAExcelProfesional(datosExcel, `Rendimiento_Enfermeras_${sufijo}`, 'Rendimiento');
  }

  contactarEnfermera(enf: EnfermeraResumen, event?: Event): void {
    if (event) event.stopPropagation();
    const tel = enf.telefono || '4771596959';
    const pctHoy = enf.metaDiaria > 0 ? Math.round((enf.visitasHoy / enf.metaDiaria) * 100) : 0;
    Swal.fire({
      title: enf.nombre_completo,
      html: `
        <div style="text-align: left; font-size: 13.5px; color: #334155; line-height: 1.7; background: #F8FAFC; padding: 14px 16px; border-radius: 12px; border: 1px solid #E2E8F0;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #64748B;">Zona Territorial:</span>
            <strong>${enf.zona} (ZS ${enf.zs})</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #64748B;">Teléfono:</span>
            <strong>${tel}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #64748B;">Avance del Padrón:</span>
            <strong style="color: #691C32;">${enf.progresoPct}% (${enf.visitados}/${enf.totalPacientes})</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: #64748B;">Actividad Hoy:</span>
            <strong>${enf.visitasHoy} / ${enf.metaDiaria} visitas (${pctHoy}%)</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #64748B;">Incidencias:</span>
            <strong style="color: #BE123C;">${enf.incidencias} reportadas</strong>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: '<i class="fab fa-whatsapp"></i> Enviar WhatsApp',
      cancelButtonText: '<i class="fas fa-phone"></i> Llamar Ahora',
      confirmButtonColor: '#16A34A',
      cancelButtonColor: '#691C32'
    }).then(result => {
      if (result.isConfirmed) {
        const cleanTel = tel.replace(/\D/g, '');
        const finalTel = cleanTel.length === 10 ? `52${cleanTel}` : cleanTel;
        const url = `https://wa.me/${finalTel}?text=${encodeURIComponent('Hola ' + enf.nombre_completo + ', me comunico desde la supervisión de Enlace Salud Casa por Casa para revisar el avance operativo.')}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        window.location.href = `tel:${tel.replace(/\D/g, '')}`;
      }
    });
  }

  verPacientesDeEnfermera(idEnfermera: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.router.navigate([`${this.rutaBase}/pacientes`], { queryParams: { enfermera: idEnfermera } });
  }

  verIncidenciasDeEnfermera(idEnfermera?: number, event?: Event): void {
    if (event) event.stopPropagation();
    if (idEnfermera) {
      this.router.navigate([`${this.rutaBase}/incidencias`], { queryParams: { enfermera: idEnfermera } });
    } else {
      this.router.navigate([`${this.rutaBase}/incidencias`]);
    }
  }

  verEnMapaEnfermera(idEnfermera: number, event?: Event): void {
    if (event) event.stopPropagation();
    sessionStorage.setItem('enlace_enfermera_mapa', String(idEnfermera));
    this.router.navigate(['/dashboard']);
  }

  copiarDato(valor: string | undefined, etiqueta: string): void {
    if (!valor) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(valor);
    }
    this.toastMensaje = `${etiqueta} copiado al portapapeles`;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMensaje = '';
    }, 2400);
  }

  getNivelColor(pct: number): 'ok' | 'mid' | 'low' {
    if (pct >= 65) return 'ok';
    if (pct >= 45) return 'mid';
    return 'low';
  }

  getPorcentajeBarra(valor: number, max: number): number {
    if (!max || max <= 0) return 0;
    return Math.min(100, Math.round((valor / max) * 100));
  }

  getIniciales(nombre: string): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  }
}
