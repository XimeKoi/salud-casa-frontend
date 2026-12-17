// src/app/pages/enlace/incidencias/enlace-incidencias.component.ts

import { Component, OnInit, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EnlaceService, EnfermeraResumen, IncidenciaEnlace } from '../../../services/enlace.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-enlace-incidencias',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './enlace-incidencias.component.html',
  styleUrls: ['./enlace-incidencias.component.scss']
})
export class EnlaceIncidenciasComponent implements OnInit {
  incidencias: IncidenciaEnlace[] = [];
  incidenciasFiltradas: IncidenciaEnlace[] = [];
  enfermeras: EnfermeraResumen[] = [];
  loading: boolean = true;

  // Vista y orden
  vistaModo: 'tarjetas' | 'tabla' = 'tarjetas';
  ordenCampo: 'fecha' | 'tipo' | 'enfermera' | 'estado' = 'fecha';
  ordenAsc: boolean = false;

  // Selector buscable de enfermera
  pickerAbierto: boolean = false;
  busquedaPicker: string = '';

  // Paginación
  paginaActual: number = 1;
  pageSize: number = 12;
  pageSizes: number[] = [9, 12, 24, 48];
  Math = Math;

  // Filtros
  searchTerm: string = '';
  filtroEnfermera: string = 'todas';
  filtroTipo: string = 'todos';
  filtroEstado: string = 'todos'; // todos | recibida | en proceso | resuelta
  soloConFotos: boolean = false;

  // Modales
  fotoSeleccionada: string | null = null;
  mostrarModalFoto: boolean = false;
  incidenciaDetalle: IncidenciaEnlace | null = null;
  mostrarModalDetalle: boolean = false;

  // Toast rápido
  toastMensaje: string = '';
  private toastTimeout: any = null;

  get enVistaDistrital(): boolean {
    return this.router.url.startsWith('/distrital');
  }

  constructor(
    private enlaceService: EnlaceService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.pickerAbierto && !target.closest('.nurse-picker-wrap')) {
      this.pickerAbierto = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.mostrarModalFoto) {
      this.cerrarModalFoto();
    } else if (this.mostrarModalDetalle) {
      this.cerrarModalDetalle();
    } else if (this.pickerAbierto) {
      this.pickerAbierto = false;
    }
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['enfermera']) {
        this.filtroEnfermera = String(params['enfermera']);
      }
      this.cargarDatos();
    });
  }

  cargarDatos(forzar: boolean = false): void {
    this.loading = true;
    if (forzar) {
      this.enlaceService.limpiarCache();
    }

    this.enlaceService.getEnfermeras().subscribe(enfs => {
      this.enfermeras = enfs || [];
    });

    this.enlaceService.getIncidencias().subscribe({
      next: (data) => {
        this.incidencias = data || [];
        this.aplicarFiltros();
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
  private normalizarTexto(txt: string | undefined): string {
    return (txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  togglePicker(): void {
    this.pickerAbierto = !this.pickerAbierto;
    if (this.pickerAbierto) {
      this.busquedaPicker = '';
    }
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

  get enfermeraSeleccionadaObj(): EnfermeraResumen | null {
    if (this.filtroEnfermera === 'todas') return null;
    return this.enfermeras.find(e => String(e.id) === this.filtroEnfermera) || null;
  }

  seleccionarEnfermeraFiltro(id: string | number): void {
    this.filtroEnfermera = String(id);
    this.pickerAbierto = false;
    this.busquedaPicker = '';
    this.aplicarFiltros();
  }

  // ============================================
  // CLASIFICACIÓN & MÉTRICAS
  // ============================================
  normalizarEstado(inc: IncidenciaEnlace): 'recibida' | 'en proceso' | 'resuelta' {
    if (inc.resuelta || (inc.estado || '').toLowerCase() === 'resuelta') return 'resuelta';
    const est = (inc.estado || '').toLowerCase();
    if (est === 'en proceso' || est === 'en_proceso') return 'en proceso';
    return 'recibida';
  }

  get totalRecibidas(): number {
    return this.incidencias.filter(i => this.normalizarEstado(i) === 'recibida').length;
  }

  get totalEnProceso(): number {
    return this.incidencias.filter(i => this.normalizarEstado(i) === 'en proceso').length;
  }

  get totalResueltas(): number {
    return this.incidencias.filter(i => this.normalizarEstado(i) === 'resuelta').length;
  }

  get totalConFotos(): number {
    return this.incidencias.filter(i => i.fotos && i.fotos.length > 0).length;
  }

  get incidenciasPendientes(): number {
    return this.totalRecibidas + this.totalEnProceso;
  }

  get porcentajeResolucion(): number {
    if (!this.incidencias.length) return 100;
    return Math.round((this.totalResueltas / this.incidencias.length) * 100);
  }

  get segmentosBarraEstado(): { key: string; label: string; count: number; pct: number; color: string }[] {
    const total = this.incidencias.length || 1;
    return [
      { key: 'resuelta', label: 'Resueltas', count: this.totalResueltas, pct: Math.round((this.totalResueltas / total) * 1000) / 10, color: '#10B981' },
      { key: 'en proceso', label: 'En Proceso', count: this.totalEnProceso, pct: Math.round((this.totalEnProceso / total) * 1000) / 10, color: '#F59E0B' },
      { key: 'recibida', label: 'Recibidas', count: this.totalRecibidas, pct: Math.round((this.totalRecibidas / total) * 1000) / 10, color: '#E11D48' }
    ].filter(s => s.count > 0);
  }

  contarPorTipo(tipoClave: string): number {
    return this.incidencias.filter(inc => {
      const t = (inc.tipo || '').toLowerCase();
      if (tipoClave === 'otro') {
        return t === 'otro' || t === 'otros' || !['no_localizado', 'rechazo', 'cambio_domicilio', 'finado', 'fallecimiento', 'zona_insegura'].includes(t);
      }
      if (tipoClave === 'finado') return t === 'finado' || t === 'fallecimiento';
      return t === tipoClave;
    }).length;
  }

  get resumenMotivos(): { key: string; label: string; icono: string; clase: string; count: number }[] {
    const defs = [
      { key: 'no_localizado', label: 'No Localizado', icono: 'fa-location-crosshairs', clase: 'no-loc' },
      { key: 'rechazo', label: 'Rechazo', icono: 'fa-ban', clase: 'rechazo' },
      { key: 'cambio_domicilio', label: 'Cambio Dom.', icono: 'fa-truck-moving', clase: 'cambio' },
      { key: 'zona_insegura', label: 'Difícil Acceso', icono: 'fa-shield-halved', clase: 'insegura' },
      { key: 'finado', label: 'Finado', icono: 'fa-ribbon', clase: 'finado' },
      { key: 'otro', label: 'Otro Motivo', icono: 'fa-triangle-exclamation', clase: 'otro' }
    ];
    return defs.map(d => ({ ...d, count: this.contarPorTipo(d.key) })).filter(d => d.count > 0);
  }

  get tieneFiltrosActivos(): boolean {
    return !!(
      (this.searchTerm && this.searchTerm.trim()) ||
      this.filtroEnfermera !== 'todas' ||
      this.filtroTipo !== 'todos' ||
      this.filtroEstado !== 'todos' ||
      this.soloConFotos
    );
  }

  // ============================================
  // FILTROS, ORDEN & PAGINACIÓN
  // ============================================
  setFiltroEstado(estado: string): void {
    this.filtroEstado = estado;
    this.soloConFotos = false;
    if (estado === 'todos') {
      this.filtroTipo = 'todos';
    }
    this.aplicarFiltros();
  }

  toggleSoloConFotos(): void {
    this.soloConFotos = !this.soloConFotos;
    if (this.soloConFotos) {
      this.filtroEstado = 'todos';
    }
    this.aplicarFiltros();
  }

  toggleFiltroTipo(tipo: string): void {
    this.filtroTipo = this.filtroTipo === tipo ? 'todos' : tipo;
    this.aplicarFiltros();
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroEnfermera = 'todas';
    this.filtroTipo = 'todos';
    this.filtroEstado = 'todos';
    this.soloConFotos = false;
    this.ordenCampo = 'fecha';
    this.ordenAsc = false;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    const term = this.normalizarTexto(this.searchTerm);

    const lista = this.incidencias.filter(inc => {
      const matchText = !term ||
        this.normalizarTexto(String(inc.id || '')).includes(term) ||
        this.normalizarTexto(inc.descripcion).includes(term) ||
        this.normalizarTexto(inc.direccion).includes(term) ||
        this.normalizarTexto(inc.datosPaciente?.nombre).includes(term) ||
        this.normalizarTexto(inc.enfermeraNombre).includes(term) ||
        this.normalizarTexto(inc.enfermeraZona).includes(term) ||
        this.normalizarTexto(inc.otroTexto).includes(term);

      const matchEnf = this.filtroEnfermera === 'todas' ||
        String(inc.enfermeraId) === this.filtroEnfermera;

      const tipoLower = (inc.tipo || '').toLowerCase();
      const matchTipo = this.filtroTipo === 'todos' ||
        tipoLower === this.filtroTipo.toLowerCase() ||
        (this.filtroTipo === 'finado' && tipoLower === 'fallecimiento') ||
        (this.filtroTipo === 'otro' && (
          tipoLower === 'otro' ||
          tipoLower === 'otros' ||
          !['no_localizado', 'rechazo', 'cambio_domicilio', 'finado', 'fallecimiento', 'zona_insegura'].includes(tipoLower)
        ));

      const estNorm = this.normalizarEstado(inc);
      const matchEstado = this.soloConFotos
        ? true
        : (this.filtroEstado === 'todos' ? estNorm === 'recibida' : estNorm === this.filtroEstado);
      const matchFotos = !this.soloConFotos || Boolean(inc.fotos && inc.fotos.length > 0);

      return matchText && matchEnf && matchTipo && matchEstado && matchFotos;
    });

    const dir = this.ordenAsc ? 1 : -1;
    lista.sort((a, b) => {
      if (this.ordenCampo === 'fecha') {
        return (new Date(a.fecha || 0).getTime() - new Date(b.fecha || 0).getTime()) * dir;
      }
      if (this.ordenCampo === 'tipo') {
        return this.getTipoLabel(a.tipo).localeCompare(this.getTipoLabel(b.tipo)) * dir;
      }
      if (this.ordenCampo === 'enfermera') {
        return (a.enfermeraNombre || '').localeCompare(b.enfermeraNombre || '') * dir;
      }
      if (this.ordenCampo === 'estado') {
        return this.normalizarEstado(a).localeCompare(this.normalizarEstado(b)) * dir;
      }
      return 0;
    });

    this.incidenciasFiltradas = lista;
    this.cdr.detectChanges();
  }

  get totalPaginas(): number {
    return Math.ceil(this.incidenciasFiltradas.length / this.pageSize) || 1;
  }

  get incidenciasPaginadas(): IncidenciaEnlace[] {
    const start = (this.paginaActual - 1) * this.pageSize;
    return this.incidenciasFiltradas.slice(start, start + this.pageSize);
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

  cambiarPageSize(size: any): void {
    this.pageSize = Number(size);
    this.paginaActual = 1;
  }

  cambiarPagina(pag: number): void {
    if (pag >= 1 && pag <= this.totalPaginas) {
      this.paginaActual = pag;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  // ============================================
  // ACCIONES OPERATIVAS, MODALES Y EXPORTACIÓN
  // ============================================
  cambiarEstado(inc: IncidenciaEnlace, nuevoEstado: 'recibida' | 'en proceso' | 'resuelta', event?: Event): void {
    if (event) event.stopPropagation();
    if (this.normalizarEstado(inc) === nuevoEstado) return;

    inc.estado = nuevoEstado;
    inc.resuelta = nuevoEstado === 'resuelta';

    const etiquetaDestino = nuevoEstado === 'resuelta'
      ? 'Resueltas'
      : (nuevoEstado === 'en proceso' ? 'En Proceso' : 'Recibidas');

    // Re-filtrar de inmediato para quitarla de "Todas" / pestaña anterior y enviarla a su sección
    this.aplicarFiltros();
    this.mostrarToast(`Incidencia #${inc.id} movida a "${etiquetaDestino}"`);

    this.enlaceService.actualizarEstadoIncidencia(inc.id, nuevoEstado).subscribe({
      next: () => {
        this.aplicarFiltros();
      },
      error: () => {
        this.aplicarFiltros();
      }
    });
  }

  exportarIncidenciasExcel(): void {
    if (!this.incidenciasFiltradas.length) return;

    const datosExcel = this.incidenciasFiltradas.map((inc, idx) => ({
      'No.': idx + 1,
      'Folio': `#${inc.id}`,
      'Tipo de Incidencia': this.getTipoLabel(inc.tipo),
      'Estatus': this.normalizarEstado(inc).toUpperCase(),
      'Paciente': inc.datosPaciente?.nombre || 'Paciente Registrado',
      'Teléfono Paciente': inc.datosPaciente?.telefono || 'Sin registro',
      'Dirección': inc.direccion || '',
      'Descripción / Observaciones': inc.descripcion || '',
      'Nota Adicional': inc.otroTexto || '',
      'Enfermera Reportante': inc.enfermeraNombre || '',
      'Zona Territorial': inc.enfermeraZona || '',
      'Fecha y Hora': inc.fecha ? new Date(inc.fecha).toLocaleString('es-MX') : '',
      'Evidencias Fotográficas': inc.fotos ? inc.fotos.length : 0
    }));

    exportarAExcelProfesional(datosExcel, 'Incidencias_Campo_Enlace', 'Incidencias');
  }

  contactarEnfermeraWhatsApp(inc: IncidenciaEnlace, event?: Event): void {
    if (event) event.stopPropagation();
    const enf = this.enfermeras.find(e => e.id === inc.enfermeraId);
    const tel = enf?.telefono || '4771596959';
    const clean = tel.replace(/\D/g, '');
    const finalTel = clean.length === 10 ? `52${clean}` : clean;
    const msg = encodeURIComponent(
      `Hola ${inc.enfermeraNombre || 'Enfermera'}, te contacto desde Supervisión Enlace por la incidencia #${inc.id} (${this.getTipoLabel(inc.tipo)}) del paciente ${inc.datosPaciente?.nombre || ''}.`
    );
    window.open(`https://wa.me/${finalTel}?text=${msg}`, '_blank', 'noopener,noreferrer');
  }

  abrirEnGoogleMaps(direccion: string, event?: Event): void {
    if (event) event.stopPropagation();
    if (!direccion) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion + ' LEON GUANAJUATO')}`, '_blank', 'noopener,noreferrer');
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
    this.toastMensaje = msg;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMensaje = '';
    }, 2500);
  }

  abrirFoto(fotoUrl: string, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.fotoSeleccionada = fotoUrl;
    this.mostrarModalFoto = true;
    this.cdr.detectChanges();
  }

  cerrarModalFoto(): void {
    this.mostrarModalFoto = false;
    this.fotoSeleccionada = null;
    this.cdr.detectChanges();
  }

  abrirDetalle(inc: IncidenciaEnlace, event?: Event): void {
    if (event) event.stopPropagation();
    this.incidenciaDetalle = inc;
    this.mostrarModalDetalle = true;
  }

  cerrarModalDetalle(): void {
    this.mostrarModalDetalle = false;
    this.incidenciaDetalle = null;
  }

  // Helpers visuales
  getTipoLabel(tipo: string): string {
    switch ((tipo || '').toLowerCase()) {
      case 'no_localizado': return 'No Localizado';
      case 'rechazo': return 'Rechazo de Visita';
      case 'cambio_domicilio': return 'Cambio de Domicilio';
      case 'finado':
      case 'fallecimiento': return 'Defunción / Finado';
      case 'zona_insegura': return 'Zona de Difícil Acceso';
      default: return 'Incidencia Operativa';
    }
  }

  getTipoClase(tipo: string): string {
    switch ((tipo || '').toLowerCase()) {
      case 'no_localizado': return 'no-loc';
      case 'rechazo': return 'rechazo';
      case 'cambio_domicilio': return 'cambio';
      case 'finado':
      case 'fallecimiento': return 'finado';
      case 'zona_insegura': return 'insegura';
      default: return 'otro';
    }
  }

  getTipoIcono(tipo: string): string {
    switch ((tipo || '').toLowerCase()) {
      case 'no_localizado': return 'fa-location-crosshairs';
      case 'rechazo': return 'fa-ban';
      case 'cambio_domicilio': return 'fa-truck-moving';
      case 'finado':
      case 'fallecimiento': return 'fa-ribbon';
      case 'zona_insegura': return 'fa-shield-halved';
      default: return 'fa-triangle-exclamation';
    }
  }

  getIniciales(nombre: string | undefined): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    return nombre.substring(0, 2).toUpperCase();
  }
}
