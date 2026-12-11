// src/app/pages/enlace/enfermeras/enlace-enfermeras.component.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EnlaceService, EnfermeraResumen } from '../../../services/enlace.service';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { exportarAExcelProfesional } from '../../../utils/excel-exporter.util';

@Component({
  selector: 'app-enlace-enfermeras',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './enlace-enfermeras.component.html',
  styleUrls: ['./enlace-enfermeras.component.scss']
})
export class EnlaceEnfermerasComponent implements OnInit {
  enfermeras: EnfermeraResumen[] = [];
  enfermerasFiltradas: EnfermeraResumen[] = [];
  loading: boolean = true;

  // ⭐ Filtros propios de un Directorio de Personal
  searchTerm: string = '';
  filtroZs: string = 'todas';
  filtroZonaEspecifica: string = 'todas';
  letraSeleccionada: string = 'TODAS';
  ordenDirectorio: 'alfabetico' | 'zona' | 'id' | 'pacientes' = 'alfabetico';
  vistaModo: 'credenciales' | 'lista' = 'credenciales';

  // Feedback visual al copiar datos (Teléfono, CURP, ID)
  copiadoMensaje: string = '';
  private copyTimeout: any = null;

  // Paginación
  paginaActual: number = 1;
  pageSize: number = 12;
  pageSizes: number[] = [12, 24, 48, 100];
  Math = Math;

  // Modal de Expediente Institucional
  enfermeraSeleccionada: EnfermeraResumen | null = null;
  mostrarModalExpediente: boolean = false;

  get enVistaDistrital(): boolean {
    return this.router.url.startsWith('/distrital');
  }

  get rutaBase(): string {
    return this.enVistaDistrital ? '/distrital' : '/enlace';
  }

  constructor(
    private enlaceService: EnlaceService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarEnfermeras();
  }

  cargarDatos(): void {
    this.enlaceService.limpiarCache();
    this.cargarEnfermeras();
  }

  cargarEnfermeras(): void {
    this.loading = true;
    this.enlaceService.getEnfermeras().subscribe({
      next: (data) => {
        this.enfermeras = data;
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

  // Letras disponibles dinámicamente según las iniciales de las enfermeras
  get letrasDisponibles(): string[] {
    const letras = new Set<string>();
    this.enfermeras.forEach(e => {
      const nombre = (e.nombre_completo || '').trim();
      if (nombre.length > 0) {
        letras.add(nombre[0].toUpperCase());
      }
    });
    return Array.from(letras).sort();
  }

  // Zonas territoriales únicas para filtro rápido
  get zonasTerritorialesUnicas(): string[] {
    const zonas = new Set<string>();
    this.enfermeras.forEach(e => {
      if (e.zona && e.zona.trim()) {
        zonas.add(e.zona.trim());
      }
    });
    return Array.from(zonas).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }

  get listaZSDisponibles(): string[] {
    const set = new Set<string>();
    this.enfermeras.forEach(e => {
      if (e.zs !== undefined && e.zs !== null && String(e.zs).trim() !== '') {
        set.add(String(e.zs));
      }
    });
    const arr = Array.from(set).sort((a, b) => Number(a) - Number(b));
    return arr.length > 0 ? arr : ['5', '6'];
  }

  contarPorZS(zs: string): number {
    if (zs === 'todas') return this.enfermeras.length;
    return this.enfermeras.filter(e => String(e.zs) === zs).length;
  }

  seleccionarLetra(letra: string): void {
    this.letraSeleccionada = letra;
    this.aplicarFiltros();
  }

  cambiarFiltroZS(zs: string): void {
    this.filtroZs = zs;
    this.aplicarFiltros();
  }

  cambiarFiltroZona(zona: string): void {
    this.filtroZonaEspecifica = zona;
    this.aplicarFiltros();
  }

  cambiarOrden(orden: any): void {
    this.ordenDirectorio = orden;
    this.aplicarFiltros();
  }

  cambiarPageSize(size: any): void {
    this.pageSize = Number(size);
    this.paginaActual = 1;
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroZs = 'todas';
    this.filtroZonaEspecifica = 'todas';
    this.letraSeleccionada = 'TODAS';
    this.ordenDirectorio = 'alfabetico';
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    const norm = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const term = norm(this.searchTerm);

    let lista = this.enfermeras.filter(enf => {
      const matchText = !term ||
        norm(enf.nombre_completo).includes(term) ||
        norm(enf.zona).includes(term) ||
        norm(enf.id_interno || '').includes(term) ||
        norm(enf.telefono || '').includes(term) ||
        norm(enf.curp || '').includes(term) ||
        norm((enf as any).username || '').includes(term);

      const matchZs = this.filtroZs === 'todas' || String(enf.zs) === this.filtroZs;

      const matchZona = this.filtroZonaEspecifica === 'todas' || (enf.zona && enf.zona.trim() === this.filtroZonaEspecifica);

      const matchLetra = this.letraSeleccionada === 'TODAS' ||
        ((enf.nombre_completo || '').trim().toUpperCase().startsWith(this.letraSeleccionada));

      return matchText && matchZs && matchZona && matchLetra;
    });

    if (this.ordenDirectorio === 'alfabetico') {
      lista.sort((a, b) => (a.nombre_completo || '').localeCompare(b.nombre_completo || ''));
    } else if (this.ordenDirectorio === 'zona') {
      lista.sort((a, b) => (a.zona || '').localeCompare(b.zona || '', undefined, { numeric: true }));
    } else if (this.ordenDirectorio === 'pacientes') {
      lista.sort((a, b) => (b.totalPacientes || 0) - (a.totalPacientes || 0));
    } else if (this.ordenDirectorio === 'id') {
      lista.sort((a, b) => String(a.id_interno || a.id).localeCompare(String(b.id_interno || b.id), undefined, { numeric: true }));
    }

    this.enfermerasFiltradas = lista;
  }

  // ⭐ Utilidad rápida para copiar Teléfono, CURP o ID al portapapeles
  copiarDato(valor: string | undefined, etiqueta: string, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (!valor) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(valor);
    }
    this.copiadoMensaje = `${etiqueta} copiado: ${valor}`;
    if (this.copyTimeout) clearTimeout(this.copyTimeout);
    this.copyTimeout = setTimeout(() => {
      this.copiadoMensaje = '';
    }, 2500);
  }

  // ⭐ Acciones Directas de Supervisión Enlace
  verEnMapa(enf: EnfermeraResumen | null): void {
    if (!enf || !enf.id) return;
    this.cerrarModal();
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

  exportarDirectorioCSV(): void {
    if (!this.enfermerasFiltradas.length) return;
    const datosExcel = this.enfermerasFiltradas.map((enf, idx) => ({
      'No.': idx + 1,
      'ID Operativo': enf.id_interno || `ENF-${enf.id}`,
      'Nombre Completo': enf.nombre_completo || '',
      'Teléfono Móvil': enf.telefono || 'Sin registro',
      'CURP Oficial': enf.curp || 'Validada en sistema',
      'Zona Territorial Asignada': enf.zona || '',
      'Zona de Supervisión (ZS)': `ZS ${enf.zs}`,
      'Región': enf.region || 'LEÓN',
      'Nivel Académico': enf.nivel_academico || 'Licenciatura en Enfermería',
      'Pacientes Asignados': enf.totalPacientes || 0
    }));

    exportarAExcelProfesional(datosExcel, 'Directorio_Enfermeras_Distrito03', 'Directorio Enfermeras');
  }

  abrirExpediente(enf: EnfermeraResumen): void {
    this.enfermeraSeleccionada = enf;
    this.mostrarModalExpediente = true;
    this.cdr.detectChanges();
  }

  cerrarModal(): void {
    this.mostrarModalExpediente = false;
    this.enfermeraSeleccionada = null;
    this.cdr.detectChanges();
  }

  cerrarExpediente(): void {
    this.cerrarModal();
  }

  verPacientes(enf: EnfermeraResumen | null): void {
    if (!enf) return;
    this.cerrarModal();
    this.router.navigate([`${this.rutaBase}/pacientes`], { queryParams: { enfermera: enf.id } });
  }

  verRendimiento(enf: EnfermeraResumen | null): void {
    if (!enf) return;
    this.cerrarModal();
    this.router.navigate([`${this.rutaBase}/rendimiento`], { queryParams: { enfermera: enf.id } });
  }

  verEvidencias(enf: EnfermeraResumen | null): void {
    if (!enf) return;
    this.cerrarModal();
    this.router.navigate([`${this.rutaBase}/evidencias`], { queryParams: { enfermeraId: enf.id } });
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }

  get totalPaginas(): number {
    return Math.ceil(this.enfermerasFiltradas.length / this.pageSize) || 1;
  }

  get enfermerasPaginadas(): EnfermeraResumen[] {
    const start = (this.paginaActual - 1) * this.pageSize;
    return this.enfermerasFiltradas.slice(start, start + this.pageSize);
  }

  get paginasArray(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  cambiarPagina(pag: number): void {
    if (pag >= 1 && pag <= this.totalPaginas) {
      this.paginaActual = pag;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  getIniciales(nombre: string): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(' ');
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return nombre.substring(0, 2).toUpperCase();
  }

  get totalPacientesDirectorio(): number {
    return this.enfermeras.reduce((acc, e) => acc + (Number(e.totalPacientes) || 0), 0);
  }

  get promedioAvanceDirectorio(): number {
    if (!this.enfermeras.length) return 0;
    const suma = this.enfermeras.reduce((acc, e) => acc + (Number(e.progresoPct) || 0), 0);
    return Math.round(suma / this.enfermeras.length);
  }

  getColorAvance(pct?: number): 'ok' | 'mid' | 'low' {
    const v = Number(pct) || 0;
    if (v >= 65) return 'ok';
    if (v >= 45) return 'mid';
    return 'low';
  }
}
