// src/app/pages/enlace/dashboard/enlace-dashboard.component.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EnlaceService, EnfermeraResumen, ResumenGlobalEnlace, IncidenciaEnlace } from '../../../services/enlace.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';

@Component({
  selector: 'app-enlace-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PageHeaderNavComponent],
  templateUrl: './enlace-dashboard.component.html',
  styleUrls: ['./enlace-dashboard.component.scss']
})
export class EnlaceDashboardComponent implements OnInit {
  usuarioEnlace: any = null;
  resumen: ResumenGlobalEnlace | null = null;
  enfermeras: EnfermeraResumen[] = [];
  incidenciasRecientes: IncidenciaEnlace[] = [];
  loading: boolean = true;
  ultimaActualizacion: Date = new Date();

  // ⭐ Conmutador de vista limpio: Lista ejecutiva escaneable vs Tarjetas
  vistaModo: 'lista' | 'tarjetas' = 'lista';

  // ⭐ Filtros unificados en una sola barra
  filtroEnfermeras: string = '';
  filtroZS: string = 'todas';
  filtroDesempeno: 'todos' | 'rezagos' | 'progreso' | 'cumplido' = 'todos';
  ordenEnfermeras: 'defecto' | 'menor_avance' | 'mayor_avance' | 'alfabetico' = 'defecto';
  paginaEnfermeras: number = 1;
  pageSizeEnfermeras: number = 12;

  // ⭐ Panel lateral (Drawer) para inspeccionar a una enfermera sin saturar la pantalla
  enfermeraInspeccionada: EnfermeraResumen | null = null;

  protected readonly Math = Math;

  get esDistrital(): boolean {
    try {
      const rol = (localStorage.getItem('rol') || '').toLowerCase();
      if (rol === 'distrital') return true;
      const raw = localStorage.getItem('userData');
      if (raw) return (JSON.parse(raw)?.role || '').toLowerCase() === 'distrital';
    } catch {}
    return false;
  }

  get enVistaDistrital(): boolean {
    return this.esDistrital && this.router.url.startsWith('/distrital');
  }

  get rutaBase(): string {
    return this.enVistaDistrital ? '/distrital' : '/enlace';
  }

  constructor(
    private enlaceService: EnlaceService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.usuarioEnlace = this.enlaceService.getUsuarioEnlace();
    this.cargarDatos();
  }

  cargarDatos(forzar: boolean = false): void {
    this.loading = true;
    if (forzar) {
      this.enlaceService.limpiarCache();
    }

    this.enlaceService.getResumenGlobal().subscribe({
      next: (res) => {
        this.resumen = res;
        this.cdr.detectChanges();
      }
    });

    this.enlaceService.getEnfermeras().subscribe({
      next: (data) => {
        this.enfermeras = data;
        this.loading = false;
        this.ultimaActualizacion = new Date();
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });

    this.enlaceService.getIncidencias().subscribe({
      next: (incs) => {
        const ordenadas = [...(incs || [])].sort(
          (a, b) => new Date(b.fecha || 0).getTime() - new Date(a.fecha || 0).getTime()
        );
        const activas = ordenadas.filter(i => !i.resuelta && (i.estado || '').toLowerCase() !== 'resuelta');
        this.incidenciasRecientes = (activas.length > 0 ? activas : ordenadas).slice(0, 5);
        this.cdr.detectChanges();
      }
    });
  }

  get listaZSDisponibles(): string[] {
    const set = new Set<string>();
    this.enfermeras.forEach(e => {
      if (e.zs !== undefined && e.zs !== null && String(e.zs).trim() !== '') {
        set.add(String(e.zs));
      }
    });
    const arr = Array.from(set).sort((a, b) => Number(a) - Number(b));
    return arr.length > 0 ? arr : ['1', '2', '3', '4', '5', '6'];
  }

  // ⭐ Filtrado dinámico unificado
  get enfermerasFiltradas(): EnfermeraResumen[] {
    let lista = [...this.enfermeras];

    if (this.filtroEnfermeras) {
      const norm = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      const term = norm(this.filtroEnfermeras);
      lista = lista.filter(enf =>
        norm(enf.nombre_completo).includes(term) ||
        norm(enf.telefono || '').includes(term) ||
        norm(enf.zona).includes(term) ||
        norm(enf.id_interno || '').includes(term) ||
        norm((enf as any).username || '').includes(term)
      );
    }

    if (this.filtroZS !== 'todas') {
      lista = lista.filter(enf => String(enf.zs) === this.filtroZS);
    }

    if (this.filtroDesempeno === 'rezagos') {
      lista = lista.filter(enf => (enf.progresoPct || 0) < 40);
    } else if (this.filtroDesempeno === 'progreso') {
      lista = lista.filter(enf => (enf.progresoPct || 0) >= 40 && (enf.progresoPct || 0) < 75);
    } else if (this.filtroDesempeno === 'cumplido') {
      lista = lista.filter(enf => (enf.progresoPct || 0) >= 75);
    }

    if (this.ordenEnfermeras === 'menor_avance') {
      lista.sort((a, b) => (a.progresoPct || 0) - (b.progresoPct || 0));
    } else if (this.ordenEnfermeras === 'mayor_avance') {
      lista.sort((a, b) => (b.progresoPct || 0) - (a.progresoPct || 0));
    } else if (this.ordenEnfermeras === 'alfabetico') {
      lista.sort((a, b) => (a.nombre_completo || '').localeCompare(b.nombre_completo || ''));
    }

    return lista;
  }

  get totalPaginasEnfermeras(): number {
    return Math.ceil(this.enfermerasFiltradas.length / this.pageSizeEnfermeras) || 1;
  }

  get enfermerasPaginadas(): EnfermeraResumen[] {
    const start = (this.paginaEnfermeras - 1) * this.pageSizeEnfermeras;
    return this.enfermerasFiltradas.slice(start, start + this.pageSizeEnfermeras);
  }

  get visitasHoyTotalCalculado(): number {
    if (this.resumen?.visitasHoyTotal) return this.resumen.visitasHoyTotal;
    return this.enfermeras.reduce((acc, enf) => acc + (enf.visitasHoy || 0), 0);
  }

  get metaHoyTotalCalculada(): number {
    if (this.resumen?.metaTotalDiaria) return this.resumen.metaTotalDiaria;
    return this.enfermeras.reduce((acc, enf) => acc + (enf.metaDiaria || 15), 0) || 345;
  }

  get porcentajeMetaHoy(): number {
    const meta = this.metaHoyTotalCalculada || 1;
    return Math.min(100, Math.round((this.visitasHoyTotalCalculado / meta) * 100));
  }

  contarPorZS(zs: string): number {
    if (zs === 'todas') return this.enfermeras.length;
    return this.enfermeras.filter(enf => String(enf.zs) === zs).length;
  }

  contarPorDesempeno(tipo: 'rezagos' | 'progreso' | 'cumplido'): number {
    if (tipo === 'rezagos') return this.enfermeras.filter(e => (e.progresoPct || 0) < 40).length;
    if (tipo === 'progreso') return this.enfermeras.filter(e => (e.progresoPct || 0) >= 40 && (e.progresoPct || 0) < 75).length;
    if (tipo === 'cumplido') return this.enfermeras.filter(e => (e.progresoPct || 0) >= 75).length;
    return 0;
  }

  getEstadoLabel(pct: number): string {
    if ((pct || 0) >= 75) return 'Al corriente';
    if ((pct || 0) >= 40) return 'En curso';
    return 'En rezago';
  }

  getEstadoClase(pct: number): 'ok' | 'mid' | 'low' {
    if ((pct || 0) >= 75) return 'ok';
    if ((pct || 0) >= 40) return 'mid';
    return 'low';
  }

  // ⭐ Inspección detallada en Drawer Lateral
  abrirInspeccion(enf: EnfermeraResumen): void {
    this.enfermeraInspeccionada = enf;
    this.cdr.detectChanges();
  }

  cerrarInspeccion(): void {
    this.enfermeraInspeccionada = null;
    this.cdr.detectChanges();
  }

  // ⭐ Acciones Operativas Directas
  verEnfermeraEnMapa(enf: EnfermeraResumen): void {
    if (!enf || !enf.id) return;
    sessionStorage.setItem('enlace_enfermera_mapa', String(enf.id));
    this.router.navigate(['/dashboard']);
  }

  abrirWhatsApp(telefono?: string, nombre?: string): void {
    if (!telefono) return;
    const numLimpio = telefono.replace(/\D/g, '');
    const telFinal = numLimpio.length === 10 ? `52${numLimpio}` : numLimpio;
    const texto = encodeURIComponent(`Hola ${nombre || 'Enfermera'}, te contacto desde la Supervisión Enlace del Distrito 03 León.`);
    window.open(`https://wa.me/${telFinal}?text=${texto}`, '_blank', 'noopener,noreferrer');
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

  exportarCSV(): void {
    if (!this.enfermeras || this.enfermeras.length === 0) return;
    const datosExcel = this.enfermeras.map((enf, idx) => ({
      'No.': idx + 1,
      'ID Operativo': enf.id_interno || `ENF-${enf.id}`,
      'Nombre Completo de la Enfermera': enf.nombre_completo || '',
      'Teléfono de Contacto': enf.telefono || 'Sin registro',
      'Zona Territorial': enf.zona || '',
      'Zona de Supervisión (ZS)': `ZS ${enf.zs}`,
      'Distrito': enf.distrito || 'DISTRITO 03 LEÓN',
      'Total Pacientes Asignados': enf.totalPacientes || 0,
      'Pacientes Visitados': enf.visitados || 0,
      'Pacientes Pendientes': enf.pendientes || 0,
      'Porcentaje de Avance': `${enf.progresoPct || 0}%`,
      'Visitas Registradas Hoy': enf.visitasHoy || 0,
      'Estado de Cumplimiento': this.getEstadoLabel(enf.progresoPct || 0)
    }));

    exportarAExcelProfesional(datosExcel, 'Supervision_Enfermeras_Distrito03', 'Supervisión Enfermeras');
  }

  cambiarOrdenEnfermeras(orden: 'defecto' | 'menor_avance' | 'mayor_avance' | 'alfabetico'): void {
    this.ordenEnfermeras = orden;
    this.paginaEnfermeras = 1;
  }

  cambiarFiltroZS(zs: string): void {
    this.filtroZS = zs;
    this.paginaEnfermeras = 1;
  }

  cambiarFiltroDesempeno(tipo: 'todos' | 'rezagos' | 'progreso' | 'cumplido'): void {
    this.filtroDesempeno = tipo;
    if (tipo === 'rezagos') {
      this.ordenEnfermeras = 'menor_avance';
    }
    this.paginaEnfermeras = 1;
  }

  limpiarFiltros(): void {
    this.filtroEnfermeras = '';
    this.filtroZS = 'todas';
    this.filtroDesempeno = 'todos';
    this.ordenEnfermeras = 'defecto';
    this.paginaEnfermeras = 1;
  }

  cambiarPaginaEnfermeras(p: number): void {
    if (p >= 1 && p <= this.totalPaginasEnfermeras) {
      this.paginaEnfermeras = p;
    }
  }

  onFiltroEnfermerasChange(): void {
    this.paginaEnfermeras = 1;
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  verPacientesDeEnfermera(idEnfermera: number): void {
    this.router.navigate([`${this.rutaBase}/pacientes`], { queryParams: { enfermera: idEnfermera } });
  }

  verRendimientoDeEnfermera(idEnfermera: number): void {
    this.router.navigate([`${this.rutaBase}/rendimiento`], { queryParams: { enfermera: idEnfermera } });
  }

  getIniciales(nombre: string): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(' ');
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  }
}
