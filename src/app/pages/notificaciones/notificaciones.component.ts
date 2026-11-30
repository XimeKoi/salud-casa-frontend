// src/app/pages/notificaciones/notificaciones.component.ts

import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NotificacionesService, Notificacion } from '../../services/notificaciones.service';
import { EnlaceService } from '../../services/enlace.service';
import { Subscription, forkJoin, of, catchError } from 'rxjs';
import Swal from 'sweetalert2';
import { PageHeaderNavComponent } from '../../components/page-header-nav/page-header-nav';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './notificaciones.component.html',
  styleUrls: ['./notificaciones.component.scss']
})
export class NotificacionesComponent implements OnInit, OnDestroy {
  notificaciones: Notificacion[] = [];
  notificacionesFiltradas: Notificacion[] = [];
  notificacionesPaginadas: Notificacion[] = [];
  contador: { total: number; noLeidas: number; urgentes: number; leidas: number } = {
    total: 0,
    noLeidas: 0,
    urgentes: 0,
    leidas: 0
  };
  cargando: boolean = true;

  // Filtros y orden
  filtroActual: 'todas' | 'noLeidas' | 'urgentes' | 'leidas' = 'todas';
  filtroTipo: string = 'todos';
  ordenCampo: 'recientes' | 'antiguas' | 'prioridad' = 'recientes';
  busquedaTexto: string = '';

  // Paginación
  totalItems: number = 0;
  paginaActual: number = 1;
  pageSize: number = 15;
  pageSizes: number[] = [10, 15, 25, 50];
  totalPaginas: number = 1;
  private todasLasNotificaciones: Notificacion[] = [];
  private subscriptions: Subscription[] = [];
  notificacionEliminando: boolean = false;

  // Selección múltiple y modales
  notificacionesSeleccionadas: number[] = [];
  modalEliminarMultipleVisible: boolean = false;
  notificacionesAEliminarMultiple: Notificacion[] = [];

  modalEliminarVisible: boolean = false;
  notificacionAEliminar: Notificacion | null = null;

  modalDetalleVisible: boolean = false;
  notificacionDetalle: Notificacion | null = null;

  // Toast rápido
  toastMensaje: string = '';
  private toastTimeout: any = null;

  constructor(
    private notificacionesService: NotificacionesService,
    private enlaceService: EnlaceService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.modalDetalleVisible) this.cerrarDetalle();
    if (this.modalEliminarVisible) this.cerrarModalEliminar();
    if (this.modalEliminarMultipleVisible) this.cerrarModalEliminarMultiple();
  }

  ngOnInit(): void {
    this.cargarNotificaciones();
    this.escucharNotificaciones();
  }

  get isEnlace(): boolean {
    try {
      const rol = localStorage.getItem('rol');
      if (rol === 'enlace' || rol === 'distrital' || rol === 'admin') return true;
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        return u.role === 'enlace' || u.role === 'distrital' || u.role === 'admin';
      }
    } catch { }
    return false;
  }

  get tieneFiltrosActivos(): boolean {
    return !!(
      (this.busquedaTexto && this.busquedaTexto.trim()) ||
      this.filtroActual !== 'todas' ||
      this.filtroTipo !== 'todos'
    );
  }

  get tiposDisponibles(): string[] {
    const set = new Set<string>();
    this.todasLasNotificaciones.forEach(n => {
      if (n.tipo) set.add(n.tipo);
    });
    return Array.from(set).sort();
  }

  get todasSeleccionadas(): boolean {
    return this.notificacionesPaginadas.length > 0 &&
      this.notificacionesPaginadas.every(n => this.notificacionesSeleccionadas.includes(n.id));
  }

  get rangoInicio(): number {
    if (this.notificacionesFiltradas.length === 0) return 0;
    return (this.paginaActual - 1) * this.pageSize + 1;
  }

  get rangoFin(): number {
    return Math.min(this.paginaActual * this.pageSize, this.notificacionesFiltradas.length);
  }

  get paginasArray(): number[] {
    const arr: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.paginaActual - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPaginas, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }

  cargarNotificaciones(): void {
    this.cargando = true;
    this.paginaActual = 1;

    const notifs$ = this.notificacionesService.obtenerNotificaciones().pipe(
      catchError(() => of([]))
    );

    const inc$ = this.isEnlace
      ? this.enlaceService.getIncidencias().pipe(catchError(() => of([])))
      : of([]);

    forkJoin({ notifs: notifs$, incidencias: inc$ }).subscribe({
      next: (res: any) => {
        let generalData: Notificacion[] = [];
        if (res.notifs && res.notifs.data && Array.isArray(res.notifs.data)) {
          generalData = res.notifs.data;
        } else if (Array.isArray(res.notifs)) {
          generalData = res.notifs;
        }

        const uidActual = this.notificacionesService.obtenerUsuarioIdActual();
        generalData = generalData.filter(n => {
          const owner = Number((n as any).usuarioId ?? (n as any).usuario_id ?? n.metadata?.usuarioId ?? 0);
          return !(owner > 0 && uidActual > 0 && owner !== uidActual);
        });

        // Unir notificaciones locales exclusivas del perfil activo
        const localesUsuario = this.leerCacheLocal().filter(n => n.id < 880000);
        const idsServidor = new Set(generalData.map(n => n.id));
        const soloLocales = localesUsuario.filter(n => !idsServidor.has(n.id));

        let enlaceData: Notificacion[] = [];
        if (this.isEnlace && Array.isArray(res.incidencias)) {
          enlaceData = res.incidencias.map((inc: any) => ({
            id: 880000 + Number(inc.id || 0),
            titulo: 'Incidencia en Campo: ' + this.formatearTipoIncidencia(inc.tipo),
            mensaje:
              'Paciente: ' + (inc.datosPaciente?.nombre || 'Paciente') +
              ' (' + (inc.direccion || 'Sin dirección') + '). Reportada por Enf. ' +
              (inc.enfermeraNombre || 'Asignada') + ' (' + (inc.enfermeraZona || 'Zona') + '). Estado: ' +
              (inc.estado ? inc.estado.toUpperCase() : (inc.resuelta ? 'RESUELTA' : 'PENDIENTE')),
            tipo: 'incidencia',
            prioridad: (inc.tipo === 'fallecimiento' || inc.tipo === 'finado' || inc.tipo === 'agresion') ? 'urgente' : 'alta',
            leida: Boolean(inc.resuelta || inc.estado === 'resuelta'),
            metadata: { incidenciaId: inc.id, enfermeraZona: inc.enfermeraZona },
            url: '/enlace/incidencias',
            createdAt: inc.fecha || new Date().toISOString()
          }));
        }

        const combinedRaw = [...enlaceData, ...generalData, ...soloLocales];
        const combined = this.notificacionesService.aplicarEstadoPersistente(combinedRaw, uidActual);
        combined.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

        this.todasLasNotificaciones = combined;
        this.totalItems = combined.length;
        this.guardarCacheLocal();
        this.actualizarContadores();
        this.aplicarFiltro();
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.todasLasNotificaciones = this.notificacionesService.aplicarEstadoPersistente(this.leerCacheLocal());
        this.totalItems = this.todasLasNotificaciones.length;
        this.actualizarContadores();
        this.aplicarFiltro();
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  private leerCacheLocal(): Notificacion[] {
    try {
      const uidActual = this.notificacionesService.obtenerUsuarioIdActual();
      const cacheKey = this.notificacionesService.obtenerClaveCacheUsuario(uidActual);
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed.filter((n: any) => {
            const owner = Number(n.usuarioId ?? n.usuario_id ?? n.metadata?.usuarioId ?? 0);
            return !(owner > 0 && uidActual > 0 && owner !== uidActual);
          });
        }
      }
    } catch { }
    return [];
  }

  private guardarCacheLocal(): void {
    try {
      const cacheKey = this.notificacionesService.obtenerClaveCacheUsuario();
      localStorage.setItem(cacheKey, JSON.stringify(this.todasLasNotificaciones));
    } catch { }
  }

  escucharNotificaciones(): void {
    this.subscriptions.push(
      this.notificacionesService.getNotificaciones().subscribe({
        next: (data: any) => {
          if (data && data.length > 0 && !this.notificacionEliminando && !this.cargando) {
            const uidActual = this.notificacionesService.obtenerUsuarioIdActual();
            const propias = this.notificacionesService.aplicarEstadoPersistente(
              data.filter((d: Notificacion) => {
                if (d.id >= 880000) return false;
                const owner = Number(d.usuarioId ?? d.usuario_id ?? d.metadata?.usuarioId ?? 0);
                return !(owner > 0 && uidActual > 0 && owner !== uidActual);
              }),
              uidActual
            );
            const existingEnlace = this.isEnlace ? this.todasLasNotificaciones.filter(n => n.id >= 880000) : [];
            const mapaActual = new Map<number, Notificacion>();
            this.todasLasNotificaciones.filter(n => n.id < 880000).forEach(n => mapaActual.set(n.id, n));
            propias.forEach((n: Notificacion) => mapaActual.set(n.id, n));

            const merged = this.notificacionesService.aplicarEstadoPersistente(
              [...existingEnlace, ...Array.from(mapaActual.values())],
              uidActual
            );
            merged.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            this.todasLasNotificaciones = merged;
            this.totalItems = merged.length;
            this.guardarCacheLocal();
            this.actualizarContadores();
            this.aplicarFiltro();
            this.cdr.detectChanges();
          }
        }
      })
    );
  }

  actualizarContadores(): void {
    const total = this.todasLasNotificaciones.length;
    const noLeidas = this.todasLasNotificaciones.filter(n => !n.leida).length;
    const leidas = total - noLeidas;
    const urgentes = this.todasLasNotificaciones.filter(
      n => !n.leida && (n.prioridad === 'urgente' || n.prioridad === 'alta')
    ).length;
    this.contador = { total, noLeidas, urgentes, leidas };
    this.notificacionesService.sincronizarContadorExterno(this.todasLasNotificaciones);
  }

  private normalizarTexto(txt: string | undefined): string {
    return (txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  aplicarFiltro(): void {
    let base = [...this.todasLasNotificaciones];

    if (this.filtroActual === 'todas' || this.filtroActual === 'noLeidas') {
      base = base.filter(n => !n.leida);
    } else if (this.filtroActual === 'urgentes') {
      base = base.filter(n => !n.leida && (n.prioridad === 'urgente' || n.prioridad === 'alta'));
    } else if (this.filtroActual === 'leidas') {
      base = base.filter(n => n.leida);
    }

    if (this.filtroTipo !== 'todos') {
      base = base.filter(n => (n.tipo || '').toLowerCase() === this.filtroTipo.toLowerCase());
    }

    if (this.busquedaTexto && this.busquedaTexto.trim()) {
      const q = this.normalizarTexto(this.busquedaTexto);
      base = base.filter(n =>
        this.normalizarTexto(n.titulo).includes(q) ||
        this.normalizarTexto(n.mensaje).includes(q) ||
        this.normalizarTexto(n.tipo).includes(q)
      );
    }

    if (this.ordenCampo === 'recientes') {
      base.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (this.ordenCampo === 'antiguas') {
      base.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
    } else if (this.ordenCampo === 'prioridad') {
      const peso: Record<string, number> = { urgente: 4, alta: 3, media: 2, baja: 1 };
      base.sort((a, b) => (peso[b.prioridad] || 0) - (peso[a.prioridad] || 0));
    }

    this.notificacionesFiltradas = base;
    this.notificaciones = base;
    this.totalItems = base.length;
    this.actualizarPaginacion();
    this.cdr.detectChanges();
  }

  limpiarFiltros(): void {
    this.filtroActual = 'todas';
    this.filtroTipo = 'todos';
    this.ordenCampo = 'recientes';
    this.busquedaTexto = '';
    this.paginaActual = 1;
    this.aplicarFiltro();
  }

  cambiarFiltro(filtro: 'todas' | 'noLeidas' | 'urgentes' | 'leidas'): void {
    this.filtroActual = filtro;
    if (filtro === 'todas') {
      this.filtroTipo = 'todos';
    }
    this.paginaActual = 1;
    this.aplicarFiltro();
  }

  actualizarPaginacion(): void {
    this.totalPaginas = Math.ceil(this.notificacionesFiltradas.length / this.pageSize) || 1;
    if (this.paginaActual > this.totalPaginas) this.paginaActual = this.totalPaginas;
    if (this.paginaActual < 1) this.paginaActual = 1;
    const start = (this.paginaActual - 1) * this.pageSize;
    this.notificacionesPaginadas = this.notificacionesFiltradas.slice(start, start + this.pageSize);
  }

  irAPagina(page: number): void {
    if (page >= 1 && page <= this.totalPaginas) {
      this.paginaActual = page;
      this.actualizarPaginacion();
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      this.cdr.detectChanges();
    }
  }

  cambiarPageSize(nuevoSize: any): void {
    this.pageSize = Number(nuevoSize);
    this.paginaActual = 1;
    this.actualizarPaginacion();
    this.cdr.detectChanges();
  }

  // ============================================
  // INTERACCIÓN CON NOTIFICACIONES
  // ============================================
  abrirNotificacion(notificacion: Notificacion): void {
    if (!notificacion.leida) {
      this.toggleLeida(notificacion);
    }
    this.notificacionDetalle = notificacion;
    this.modalDetalleVisible = true;
    this.cdr.detectChanges();
  }

  cerrarDetalle(): void {
    this.modalDetalleVisible = false;
    this.notificacionDetalle = null;
    this.cdr.detectChanges();
  }

  irAlModulo(notificacion: Notificacion, event?: Event): void {
    if (event) event.stopPropagation();
    if (!notificacion.leida) {
      this.toggleLeida(notificacion);
    }
    this.cerrarDetalle();
    if (notificacion.url) {
      this.router.navigateByUrl(notificacion.url);
    }
  }

  toggleLeida(notificacion: Notificacion, event?: Event): void {
    if (event) event.stopPropagation();
    const nuevoEstado = !notificacion.leida;
    notificacion.leida = nuevoEstado;

    const original = this.todasLasNotificaciones.find(n => n.id === notificacion.id);
    if (original) original.leida = nuevoEstado;

    this.notificacionesSeleccionadas = this.notificacionesSeleccionadas.filter(id => id !== notificacion.id);
    this.notificacionesService.registrarEstadoLeida([notificacion.id], nuevoEstado);
    this.guardarCacheLocal();
    this.actualizarContadores();
    this.aplicarFiltro();
    this.mostrarToast(nuevoEstado ? 'Notificación movida a Leídas' : 'Notificación devuelta a Todas');
    this.cdr.detectChanges();

    if (notificacion.id >= 880000) return;

    this.notificacionesService.cambiarEstado(notificacion.id, nuevoEstado).subscribe({
      error: () => { }
    });
  }

  marcarTodasLeidas(): void {
    if (this.contador.noLeidas === 0) return;

    const todosIds = this.todasLasNotificaciones.map(n => n.id);
    this.todasLasNotificaciones.forEach(n => (n.leida = true));
    this.notificaciones.forEach(n => (n.leida = true));
    this.notificacionesPaginadas.forEach(n => (n.leida = true));
    this.notificacionesSeleccionadas = [];
    this.notificacionesService.registrarEstadoLeida(todosIds, true);
    this.guardarCacheLocal();
    this.actualizarContadores();
    this.aplicarFiltro();
    this.mostrarToast('Todas las notificaciones se movieron a Leídas');
    this.cdr.detectChanges();

    this.notificacionesService.marcarTodasLeidas().subscribe({
      error: () => { }
    });
  }

  // ============================================
  // SELECCIÓN MÚLTIPLE & ELIMINACIÓN
  // ============================================
  toggleSeleccion(id: number): void {
    const idx = this.notificacionesSeleccionadas.indexOf(id);
    if (idx > -1) {
      this.notificacionesSeleccionadas.splice(idx, 1);
    } else {
      this.notificacionesSeleccionadas.push(id);
    }
  }

  toggleSeleccionarTodas(event: any): void {
    const checked = event.target.checked;
    if (checked) {
      const idsPagina = this.notificacionesPaginadas.map(n => n.id);
      this.notificacionesSeleccionadas = Array.from(new Set([...this.notificacionesSeleccionadas, ...idsPagina]));
    } else {
      const idsPagina = new Set(this.notificacionesPaginadas.map(n => n.id));
      this.notificacionesSeleccionadas = this.notificacionesSeleccionadas.filter(id => !idsPagina.has(id));
    }
  }

  isSeleccionada(id: number): boolean {
    return this.notificacionesSeleccionadas.includes(id);
  }

  confirmarEliminar(notificacion: Notificacion, event?: Event): void {
    if (event) event.stopPropagation();
    this.notificacionAEliminar = notificacion;
    this.modalEliminarVisible = true;
  }

  cerrarModalEliminar(): void {
    this.modalEliminarVisible = false;
    this.notificacionAEliminar = null;
  }

  ejecutarEliminar(): void {
    if (!this.notificacionAEliminar) return;
    const id = this.notificacionAEliminar.id;
    this.removerLocalmente([id]);
    this.cerrarModalEliminar();
    if (this.notificacionDetalle?.id === id) this.cerrarDetalle();
    this.mostrarToast('Notificación eliminada');

    if (id < 880000) {
      this.notificacionesService.eliminarNotificacion(id).subscribe({ error: () => { } });
    }
  }

  eliminarSeleccionadas(): void {
    if (this.notificacionesSeleccionadas.length === 0) return;
    this.notificacionesAEliminarMultiple = this.todasLasNotificaciones.filter(n =>
      this.notificacionesSeleccionadas.includes(n.id)
    );
    this.modalEliminarMultipleVisible = true;
  }

  cerrarModalEliminarMultiple(): void {
    this.modalEliminarMultipleVisible = false;
    this.notificacionesAEliminarMultiple = [];
  }

  ejecutarEliminarMultiple(): void {
    const ids = [...this.notificacionesSeleccionadas];
    if (!ids.length) return;

    this.removerLocalmente(ids);
    this.notificacionesSeleccionadas = [];
    this.cerrarModalEliminarMultiple();
    this.mostrarToast(`${ids.length} notificaciones eliminadas`);

    ids.filter(id => id < 880000).forEach(id => {
      this.notificacionesService.eliminarNotificacion(id).subscribe({ error: () => { } });
    });
  }

  async limpiarTodasNotificaciones(): Promise<void> {
    if (this.todasLasNotificaciones.length === 0) return;

    const result = await Swal.fire({
      title: '¿Vaciar bandeja de notificaciones?',
      text: `Se eliminarán ${this.todasLasNotificaciones.length} notificaciones de tu bandeja actual.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#BE123C',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Sí, vaciar bandeja',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      const todosLosIds = this.todasLasNotificaciones.map(n => n.id);
      const idsBackend = todosLosIds.filter(id => id < 880000);
      this.notificacionEliminando = true;
      this.notificacionesService.registrarEliminadas(todosLosIds);
      this.todasLasNotificaciones = [];
      this.notificacionesSeleccionadas = [];
      this.guardarCacheLocal();
      this.actualizarContadores();
      this.aplicarFiltro();
      this.mostrarToast('Bandeja de notificaciones vaciada');
      this.cdr.detectChanges();
      setTimeout(() => { this.notificacionEliminando = false; }, 400);

      idsBackend.forEach(id => {
        this.notificacionesService.eliminarNotificacion(id).subscribe({ error: () => { } });
      });
    }
  }

  private removerLocalmente(ids: number[]): void {
    this.notificacionEliminando = true;
    const setIds = new Set(ids);
    this.notificacionesService.registrarEliminadas(ids);
    this.todasLasNotificaciones = this.todasLasNotificaciones.filter(n => !setIds.has(n.id));
    this.notificacionesSeleccionadas = this.notificacionesSeleccionadas.filter(id => !setIds.has(id));
    this.guardarCacheLocal();
    this.actualizarContadores();
    this.aplicarFiltro();
    this.cdr.detectChanges();
    setTimeout(() => { this.notificacionEliminando = false; }, 400);
  }

  mostrarToast(msg: string): void {
    this.toastMensaje = msg;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMensaje = '';
    }, 2400);
  }

  // ============================================
  // HELPERS DE FORMATO
  // ============================================
  formatearTipoIncidencia(tipo: string): string {
    const tipos: Record<string, string> = {
      no_localizado: 'No Localizado',
      cambio_domicilio: 'Cambio de Domicilio',
      fallecimiento: 'Defunción / Finado',
      finado: 'Defunción / Finado',
      rechazo: 'Rechazo del Programa',
      zona_insegura: 'Zona de Riesgo',
      paciente_hospitalizado: 'Hospitalizado',
      error_datos: 'Inconsistencia de Datos',
      agresion: 'Agresión Reportada',
      otro: 'Otro Evento'
    };
    return tipos[tipo] || tipo || 'Reporte de Campo';
  }

  getPrioridadClass(prioridad: string): string {
    const clases: Record<string, string> = {
      urgente: 'prioridad-urgente',
      alta: 'prioridad-alta',
      media: 'prioridad-media',
      baja: 'prioridad-baja'
    };
    return clases[prioridad] || 'prioridad-media';
  }

  getPrioridadTexto(prioridad: string): string {
    const textos: Record<string, string> = {
      urgente: 'Urgente',
      alta: 'Alta',
      media: 'Media',
      baja: 'Baja'
    };
    return textos[prioridad] || 'Normal';
  }

  getTipoIcono(tipo: string): string {
    const iconos: Record<string, string> = {
      paciente: 'fa-hospital-user',
      incidencia: 'fa-triangle-exclamation',
      visita: 'fa-calendar-check',
      calendario: 'fa-calendar-days',
      captura: 'fa-camera',
      sistema: 'fa-shield-halved',
      emergencia: 'fa-truck-medical',
      recordatorio: 'fa-clock'
    };
    return iconos[tipo] || 'fa-bell';
  }

  getTipoTexto(tipo: string): string {
    const textos: Record<string, string> = {
      paciente: 'Paciente',
      incidencia: 'Incidencia',
      visita: 'Visita',
      calendario: 'Calendario',
      captura: 'Captura',
      sistema: 'Sistema',
      emergencia: 'Emergencia',
      recordatorio: 'Recordatorio'
    };
    return textos[tipo] || tipo || 'Aviso';
  }

  getFechaFormateada(fecha: string): string {
    if (!fecha) return 'Reciente';
    const date = new Date(fecha);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Ahora mismo';
    if (minutes < 60) return `Hace ${minutes} min`;
    if (hours < 24) return `Hace ${hours} h`;
    if (days < 7) return `Hace ${days} d`;
    return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}
