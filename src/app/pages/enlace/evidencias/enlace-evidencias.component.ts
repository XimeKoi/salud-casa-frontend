// src/app/pages/enlace/evidencias/enlace-evidencias.component.ts

import { Component, OnInit, OnDestroy, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { abrirUrlExternaSegura, esUrlRecursoSegura } from '../../../utils/security.util';
import { PageHeaderNavComponent } from '../../../components/page-header-nav/page-header-nav';
import { EnlaceService, EnfermeraResumen } from '../../../services/enlace.service';
import { 
  EvidenciasService, 
  CarpetaEvidencia, 
  EvidenciaArchivo 
} from '../../../services/evidencias.service';
import Swal from 'sweetalert2';

export interface ResumenCarpetaEnfermera {
  cursos: number;
  documentos: number;
  fotos: number;
  visitas: number;
  incidencias: number;
  total: number;
  alDia: boolean;
  ultimaFecha?: string;
}

@Component({
  selector: 'app-enlace-evidencias',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './enlace-evidencias.component.html',
  styleUrls: ['./enlace-evidencias.component.scss']
})
export class EnlaceEvidenciasComponent implements OnInit, OnDestroy {
  usuarioEnlace: any = null;
  enfermeras: EnfermeraResumen[] = [];
  loading: boolean = true;

  // Modo de visualización:
  // 'matriz' -> Vista global con todas las enfermeras del distrito y sus carpetas oficiales
  // 'detalle' -> Vista profunda del expediente de la enfermera seleccionada
  vistaModo: 'matriz' | 'detalle' = 'matriz';

  // Filtros de búsqueda
  filtroTexto: string = '';
  filtroZona: string = 'todas';
  filtroCarpeta: string = 'todas';
  ordenMatriz: 'defecto' | 'mas_archivos' | 'menos_archivos' | 'alfabetico' = 'defecto';

  // Selección de enfermera y carpeta activa
  idEnfermeraSeleccionada: number = 8;
  carpetaActiva: CarpetaEvidencia = 'Foto de fotográfica (pacientes realizados)';
  carpetasOficiales: CarpetaEvidencia[] = [];
  pickerAbierto: boolean = false;
  busquedaPicker: string = '';

  // Archivos de la enfermera en la carpeta activa
  evidenciasEnfermeraActual: EvidenciaArchivo[] = [];
  subiendo: boolean = false;
  notaGuardadaId: string | number | null = null;

  // Lightbox modal para visualización a pantalla completa
  archivoSeleccionado: EvidenciaArchivo | null = null;
  mostrarLightbox: boolean = false;
  archivoUrlSegura: SafeResourceUrl | null = null;
  private pdfBlobUrlActual: string | null = null;
  modoVisorDoc: 'certificado' | 'pdf' = 'certificado';

  // Diccionario de conteos por enfermera
  conteoPorEnfermera: { [key: number]: ResumenCarpetaEnfermera } = {};

  protected readonly Math = Math;

  get enVistaDistrital(): boolean {
    return this.router.url.startsWith('/distrital');
  }

  constructor(
    private enlaceService: EnlaceService,
    public evidenciasService: EvidenciasService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer
  ) {
    this.carpetasOficiales = this.evidenciasService.CARPETAS;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.pickerAbierto && !target.closest('.ev-picker-wrap')) {
      this.pickerAbierto = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.mostrarLightbox) this.cerrarLightbox();
    else if (this.pickerAbierto) this.pickerAbierto = false;
  }

  private normalizarTexto(txt: string | undefined): string {
    return (txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  ngOnInit(): void {
    this.usuarioEnlace = this.enlaceService.getUsuarioEnlace();
    this.cargarDatos();

    // Comprobar parámetros de URL (ej. ?enfermeraId=3&carpeta=Cursos)
    this.route.queryParams.subscribe(params => {
      if (params['enfermeraId']) {
        const id = Number(params['enfermeraId']);
        if (!isNaN(id)) {
          this.idEnfermeraSeleccionada = id;
          if (params['carpeta'] && this.carpetasOficiales.includes(params['carpeta'] as CarpetaEvidencia)) {
            this.carpetaActiva = params['carpeta'] as CarpetaEvidencia;
          }
          this.vistaModo = 'detalle';
          this.cargarEvidenciasEnfermera();
        }
      }
    });
  }

  cargarDatos(): void {
    this.loading = true;
    this.enlaceService.getEnfermeras().subscribe({
      next: (data) => {
        this.enfermeras = data;
        this.calcularResumenCarpetas();
        if (this.enfermeras.length > 0 && !this.enfermeraActual) {
          this.idEnfermeraSeleccionada = this.enfermeras[0].id;
        }
        this.cargarEvidenciasEnfermera();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  /**
   * Calcula el número de archivos en cada una de las 5 carpetas para cada enfermera
   */
  calcularResumenCarpetas(): void {
    const todasLasEvidencias = this.evidenciasService.getEvidencias();
    const hoy = this.evidenciasService.getFechaHoy();
    const mapa: { [key: number]: ResumenCarpetaEnfermera } = {};

    this.enfermeras.forEach(enf => {
      const archivosEnf = todasLasEvidencias.filter(e => e.idPersonalEnfermeria === enf.id);
      
      const cursos = archivosEnf.filter(e => e.carpeta === 'Cursos').length;
      const documentos = archivosEnf.filter(e => e.carpeta === 'Documentos').length;
      const fotos = archivosEnf.filter(e => e.carpeta === 'Foto de fotográfica (pacientes realizados)').length;
      const visitas = archivosEnf.filter(e => e.carpeta === 'Visitas (fotos y video pacientes en la tablet)').length;
      const incidencias = archivosEnf.filter(e => e.carpeta === 'Incidencias').length;
      const total = archivosEnf.length;
      const alDia = archivosEnf.some(e => e.fechaEvidencia === hoy);
      const primerArchivo = archivosEnf[0];

      mapa[enf.id] = {
        cursos,
        documentos,
        fotos,
        visitas,
        incidencias,
        total,
        alDia,
        ultimaFecha: primerArchivo ? primerArchivo.fechaHoraSubida : undefined
      };
    });

    this.conteoPorEnfermera = mapa;
  }

  get enfermeraActual(): EnfermeraResumen | undefined {
    return this.enfermeras.find(e => e.id === Number(this.idEnfermeraSeleccionada));
  }

  get resumenEnfermeraActual(): ResumenCarpetaEnfermera {
    return this.conteoPorEnfermera[this.idEnfermeraSeleccionada] || {
      cursos: 0,
      documentos: 0,
      fotos: 0,
      visitas: 0,
      incidencias: 0,
      total: 0,
      alDia: false
    };
  }

  // ============================================
  // ⭐ TOTALES Y KPIS GLOBALES PARA EL ENLACE
  // ============================================
  get totalArchivosDistrito(): number {
    return Object.values(this.conteoPorEnfermera).reduce((acc, curr) => acc + curr.total, 0);
  }

  get totalFotosPacientes(): number {
    return Object.values(this.conteoPorEnfermera).reduce((acc, curr) => acc + curr.fotos, 0);
  }

  get totalVisitasTablet(): number {
    return Object.values(this.conteoPorEnfermera).reduce((acc, curr) => acc + curr.visitas, 0);
  }

  get totalEnfermerasAlDia(): number {
    return Object.values(this.conteoPorEnfermera).filter(c => c.alDia).length;
  }

  get totalConArchivos(): number {
    return this.enfermeras.filter(e => (this.conteoPorEnfermera[e.id]?.total || 0) > 0).length;
  }

  get totalSinArchivos(): number {
    return this.enfermeras.filter(e => (this.conteoPorEnfermera[e.id]?.total || 0) === 0).length;
  }

  get listaZonas(): string[] {
    const setZonas = new Set<string>();
    this.enfermeras.forEach(e => {
      if (e.zona) setZonas.add(e.zona);
    });
    return Array.from(setZonas).sort();
  }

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
      this.normalizarTexto(e.id_interno).includes(q) ||
      this.normalizarTexto(e.username).includes(q)
    );
  }

  get indiceEnfermeraActual(): number {
    return this.enfermeras.findIndex(e => e.id === Number(this.idEnfermeraSeleccionada));
  }

  navegarEnfermera(delta: number): void {
    if (!this.enfermeras.length) return;
    const idx = this.indiceEnfermeraActual;
    const nextIdx = (idx + delta + this.enfermeras.length) % this.enfermeras.length;
    this.seleccionarEnfermeraDetalle(this.enfermeras[nextIdx].id);
  }

  seleccionarEnfermeraDetalle(id: number): void {
    this.idEnfermeraSeleccionada = id;
    this.pickerAbierto = false;
    this.busquedaPicker = '';
    this.cargarEvidenciasEnfermera();
    this.cdr.detectChanges();
  }

  setFiltroCarpeta(valor: string): void {
    this.filtroCarpeta = valor;
    this.cdr.detectChanges();
  }

  // ============================================
  // ⭐ FILTRADO Y ORDENAMIENTO EN LA MATRIZ DE TODAS LAS ENFERMERAS
  // ============================================
  get enfermerasFiltradas(): EnfermeraResumen[] {
    let lista = [...this.enfermeras];

    if (this.filtroTexto) {
      const term = this.normalizarTexto(this.filtroTexto);
      lista = lista.filter(e =>
        this.normalizarTexto(e.nombre_completo).includes(term) ||
        (e.telefono && e.telefono.includes(term)) ||
        this.normalizarTexto(e.zona).includes(term) ||
        `zs ${e.zs}`.includes(term) ||
        this.normalizarTexto(e.id_interno).includes(term) ||
        this.normalizarTexto(e.username).includes(term)
      );
    }

    if (this.filtroZona !== 'todas') {
      lista = lista.filter(e => e.zona === this.filtroZona);
    }

    if (this.filtroCarpeta === 'con_archivos') {
      lista = lista.filter(e => (this.conteoPorEnfermera[e.id]?.total || 0) > 0);
    } else if (this.filtroCarpeta === 'sin_archivos') {
      lista = lista.filter(e => (this.conteoPorEnfermera[e.id]?.total || 0) === 0);
    } else if (this.filtroCarpeta === 'al_dia') {
      lista = lista.filter(e => this.conteoPorEnfermera[e.id]?.alDia);
    } else if (this.filtroCarpeta === 'pendiente_hoy') {
      lista = lista.filter(e => !this.conteoPorEnfermera[e.id]?.alDia);
    }

    if (this.ordenMatriz === 'mas_archivos') {
      lista.sort((a, b) => (this.conteoPorEnfermera[b.id]?.total || 0) - (this.conteoPorEnfermera[a.id]?.total || 0));
    } else if (this.ordenMatriz === 'menos_archivos') {
      lista.sort((a, b) => (this.conteoPorEnfermera[a.id]?.total || 0) - (this.conteoPorEnfermera[b.id]?.total || 0));
    } else if (this.ordenMatriz === 'alfabetico') {
      lista.sort((a, b) => (a.nombre_completo || '').localeCompare(b.nombre_completo || ''));
    }

    return lista;
  }

  // ============================================
  // ⭐ INTERACCIÓN Y NAVEGACIÓN ENTRE VISTAS
  // ============================================
  abrirCarpetaEnfermera(enf: EnfermeraResumen, carpeta?: CarpetaEvidencia): void {
    this.idEnfermeraSeleccionada = enf.id;
    if (carpeta) {
      this.carpetaActiva = carpeta;
    }
    this.vistaModo = 'detalle';
    this.cargarEvidenciasEnfermera();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cambiarEnfermeraSelector(): void {
    this.cargarEvidenciasEnfermera();
  }

  cambiarCarpeta(carpeta: CarpetaEvidencia): void {
    this.carpetaActiva = carpeta;
    this.cargarEvidenciasEnfermera();
  }

  volverAMatriz(): void {
    this.vistaModo = 'matriz';
    this.calcularResumenCarpetas();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cargarEvidenciasEnfermera(): void {
    this.evidenciasEnfermeraActual = this.evidenciasService.getEvidencias(
      Number(this.idEnfermeraSeleccionada), 
      this.carpetaActiva
    );
  }

  // ============================================
  // ⭐ CARGA Y CAPTURA DE FOTOS / ARCHIVOS
  // ============================================
  onFileSelected(event: any): void {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    const enf = this.enfermeraActual;
    const nombreEnf = enf?.nombre_completo || 'ENFERMERA';
    const zonaEnf = enf?.zona || '11 LEON';
    const zsEnf = enf?.zs || 5;

    this.subiendo = true;
    const hoy = this.evidenciasService.getFechaHoy();
    const ahora = new Date();
    const horaFormateada = ahora.toLocaleTimeString('es-MX', { hour12: false });
    const fechaHoraExacta = `${hoy} ${horaFormateada}`;

    Array.from(files).forEach((file: File, index: number) => {
      const reader = new FileReader();

      let tipo: 'foto' | 'video' | 'documento' = 'documento';
      if (file.type.startsWith('image/')) tipo = 'foto';
      else if (file.type.startsWith('video/')) tipo = 'video';

      reader.onload = (e: any) => {
        const dataUrl = e.target.result;

        const nuevaEvidencia: EvidenciaArchivo = {
          id: `ev_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`,
          idPersonalEnfermeria: Number(this.idEnfermeraSeleccionada),
          nombreEnfermera: nombreEnf,
          distrito: 'DISTRITO 03',
          zona: zonaEnf,
          zs: zsEnf,
          carpeta: this.carpetaActiva,
          fechaEvidencia: hoy,
          fechaHoraSubida: fechaHoraExacta,
          timestampSubida: Date.now() + index,
          nombreArchivo: file.name,
          tipoArchivo: tipo,
          mimeType: file.type || 'application/octet-stream',
          tamanoBytes: file.size,
          tamanoFormateado: this.evidenciasService.formatearBytes(file.size),
          urlArchivo: dataUrl,
          descripcion: '',
          subidaATiempo: true,
          esDocumentoGenerado: false
        };

        this.evidenciasService.guardarEvidencia(nuevaEvidencia);

        if (index === files.length - 1) {
          this.subiendo = false;
          this.calcularResumenCarpetas();
          this.cargarEvidenciasEnfermera();
          this.cdr.markForCheck();

          Swal.fire({
            icon: 'success',
            title: '¡Evidencia Guardada!',
            html: `Se registró <b>${files.length} archivo(s)</b> en la carpeta <i>"${this.carpetaActiva}"</i> con fecha y hora exacta: <b>${fechaHoraExacta}</b>.`,
            confirmButtonColor: '#701F2F',
            timer: 2500,
            showConfirmButton: false
          });
        }
      };

      if (file.size > 8 * 1024 * 1024) {
        // Para archivos mayores a 8MB usar placeholder ligero
        reader.readAsArrayBuffer(file);
      } else {
        reader.readAsDataURL(file);
      }
    });

    event.target.value = '';
  }

  // ============================================
  // ⭐ NOTA / TEXTO DEBAJO DE CADA FOTO O VIDEO
  // ============================================
  guardarNotaArchivo(file: EvidenciaArchivo): void {
    this.evidenciasService.actualizarDescripcion(file.id, file.descripcion || '');
    if (file.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(file)) {
      file.urlArchivo = this.evidenciasService.generarPdfInstitucional(file);
    }
    this.notaGuardadaId = file.id;
    this.cdr.markForCheck();
    setTimeout(() => {
      if (this.notaGuardadaId === file.id) {
        this.notaGuardadaId = null;
        this.cdr.markForCheck();
      }
    }, 2000);
  }

  private revocarPdfBlobActual(): void {
    if (this.pdfBlobUrlActual) {
      URL.revokeObjectURL(this.pdfBlobUrlActual);
      this.pdfBlobUrlActual = null;
    }
  }

  ngOnDestroy(): void {
    this.revocarPdfBlobActual();
  }

  // ============================================
  // ⭐ ACCIONES: LIGHTBOX, DESCARGA Y ELIMINACIÓN
  // ============================================
  abrirLightbox(file: EvidenciaArchivo): void {
    let url = file.urlArchivo;
    if (file.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(file)) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      file.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(file);
    } else if (!url || !url.trim()) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(file);
    }
    this.revocarPdfBlobActual();
    this.archivoSeleccionado = file;
    if (file.tipoArchivo === 'documento') {
      const blobUrl = this.evidenciasService.crearBlobUrlPdf(url);
      if (blobUrl) {
        this.pdfBlobUrlActual = blobUrl;
        this.archivoUrlSegura = this.sanitizer.bypassSecurityTrustResourceUrl(`${blobUrl}#view=Fit`);
      } else if (esUrlRecursoSegura(url)) {
        this.archivoUrlSegura = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      } else {
        this.archivoUrlSegura = null;
      }
    } else {
      this.archivoUrlSegura = null;
    }
    this.mostrarLightbox = true;
  }

  cerrarLightbox(): void {
    this.mostrarLightbox = false;
    this.archivoSeleccionado = null;
    this.archivoUrlSegura = null;
    this.revocarPdfBlobActual();
  }

  descargarArchivo(file: EvidenciaArchivo): void {
    let url = file.urlArchivo;
    if (file.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(file)) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      file.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(file);
    } else if (!url || !url.trim()) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(file);
    }

    try {
      if (url.startsWith('data:')) {
        const partes = url.split(',');
        const mime = partes[0].match(/:(.*?);/)?.[1] || 'application/pdf';
        const byteCharacters = atob(partes[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });
        const blobUrl = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = file.nombreArchivo || 'documento_institucional.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `Descargando: ${file.nombreArchivo}`,
          showConfirmButton: false,
          timer: 2500
        });
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.download = file.nombreArchivo || 'documento_institucional';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (e) {
      console.error('Error descargando archivo:', e);
      abrirUrlExternaSegura(url);
    }
  }

  abrirEnNuevaPestana(file: EvidenciaArchivo): void {
    let url = file.urlArchivo;
    if (file.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(file)) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      file.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(file);
    } else if (!url || !url.trim()) {
      url = this.evidenciasService.generarPdfInstitucional(file);
      file.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(file);
    }

    if (url.startsWith('data:application/pdf;base64,')) {
      const blobUrl = this.evidenciasService.crearBlobUrlPdf(url);
      if (blobUrl) {
        window.open(`${blobUrl}#view=Fit`, '_blank', 'noopener,noreferrer');
        return;
      }
    }
    abrirUrlExternaSegura(url);
  }

  eliminarArchivo(file: EvidenciaArchivo): void {
    Swal.fire({
      title: '¿Eliminar archivo?',
      html: `¿Deseas eliminar permanentemente <b>"${file.nombreArchivo}"</b> de la carpeta institucional?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#701F2F',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((res) => {
      if (res.isConfirmed) {
        this.evidenciasService.eliminarEvidencia(file.id);
        this.calcularResumenCarpetas();
        this.cargarEvidenciasEnfermera();
        this.cdr.markForCheck();
        Swal.fire({
          icon: 'success',
          title: 'Archivo eliminado',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  }

  getIniciales(nombre: string): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(' ');
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + (partes[1] ? partes[1][0] : '')).toUpperCase();
  }
}
