// src/app/pages/evidencias/evidencias.component.ts

import { Component, OnInit, OnDestroy, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { abrirUrlExternaSegura, esUrlRecursoSegura } from '../../utils/security.util';
import { Subscription } from 'rxjs';
import { 
  EvidenciasService, 
  CarpetaEvidencia, 
  EvidenciaArchivo, 
  EstadoDiaEvidencia 
} from '../../services/evidencias.service';
import { DistritalService, EnfermeraDistrital } from '../../services/distrital.service';
import { PageHeaderNavComponent } from '../../components/page-header-nav/page-header-nav';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-evidencias',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, PageHeaderNavComponent],
  templateUrl: './evidencias.component.html',
  styleUrls: ['./evidencias.component.scss']
})
export class EvidenciasComponent implements OnInit, OnDestroy {
  usuarioActual: any = null;
  esSupervisor: boolean = false;
  catalogoEnfermeras: EnfermeraDistrital[] = [];
  idEnfermeraSeleccionada: number = 1;

  carpetaActiva: CarpetaEvidencia = 'Foto de fotográfica (pacientes realizados)';
  carpetas: CarpetaEvidencia[] = [];

  fechaSeleccionada: string = '';
  diasRecientes: EstadoDiaEvidencia[] = [];
  estadoDiaActual: EstadoDiaEvidencia | null = null;

  evidencias: EvidenciaArchivo[] = [];
  archivoSeleccionado: EvidenciaArchivo | null = null;
  mostrarModalLightbox: boolean = false;
  archivoUrlSegura: SafeResourceUrl | null = null;
  private pdfBlobUrlActual: string | null = null;
  modoVisorDoc: 'certificado' | 'pdf' = 'certificado';

  subiendo: boolean = false;
  progresoSubida: string = '';
  arrastrandoArchivo: boolean = false;
  notaGuardadaId: string | number | null = null;

  // Cámara en vivo (WebRTC getUserMedia) con respaldo nativo
  @ViewChild('videoCamara') videoCamaraRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('inputCamaraNativa') inputCamaraNativaRef?: ElementRef<HTMLInputElement>;
  mostrarModalCamara: boolean = false;
  camaraCargando: boolean = false;
  camaraFacingMode: 'environment' | 'user' = 'environment';
  fotoCapturadaPreview: string | null = null;
  private camaraStream: MediaStream | null = null;
  private evidenciasSub?: Subscription;

  constructor(
    public evidenciasService: EvidenciasService,
    private distritalService: DistritalService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer
  ) {
    this.carpetas = this.evidenciasService.CARPETAS;
  }

  ngOnInit(): void {
    this.fechaSeleccionada = this.evidenciasService.getFechaHoy();
    this.cargarUsuario();
    this.cargarCatalogoEnfermeras();
    this.evidenciasSub = this.evidenciasService.evidenciasActualizadas$.subscribe(() => {
      this.actualizarDiasYEvidencias();
    });
    this.evidenciasService.hidratarDesdeIndexedDB();
  }

  cargarUsuario(): void {
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        this.usuarioActual = JSON.parse(userStr);
        const rol = (this.usuarioActual.role || this.usuarioActual.rol || localStorage.getItem('rol') || '').toLowerCase();
        this.esSupervisor = ['distrital', 'enlace', 'admin', 'coordinador'].includes(rol);
        
        if (!this.esSupervisor) {
          // Si es enfermera, forzar su propio ID de personal enfermería
          this.idEnfermeraSeleccionada = Number(this.usuarioActual.id_personal_enfermeria || this.usuarioActual.id || 1);
        } else {
          this.idEnfermeraSeleccionada = Number(this.usuarioActual.id_personal_enfermeria || this.usuarioActual.id || 1);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  cargarCatalogoEnfermeras(): void {
    this.distritalService.getEnfermeras().subscribe(enfs => {
      this.catalogoEnfermeras = enfs;
      if (!this.esSupervisor) {
        // La enfermera siempre queda fija en su propio expediente
        this.idEnfermeraSeleccionada = Number(this.usuarioActual?.id_personal_enfermeria || this.usuarioActual?.id || 1);
      } else {
        if (this.catalogoEnfermeras.length > 0 && (!this.idEnfermeraSeleccionada || this.idEnfermeraSeleccionada <= 0)) {
          this.idEnfermeraSeleccionada = this.catalogoEnfermeras[0].id;
        }
      }
      this.actualizarDiasYEvidencias();
    });
  }

  get enfermeraSeleccionada(): EnfermeraDistrital | undefined {
    return this.catalogoEnfermeras.find(e => e.id === Number(this.idEnfermeraSeleccionada));
  }

  cambiarEnfermera(): void {
    if (!this.esSupervisor) {
      this.idEnfermeraSeleccionada = Number(this.usuarioActual?.id_personal_enfermeria || this.usuarioActual?.id || 1);
    }
    this.actualizarDiasYEvidencias();
  }

  seleccionarCarpeta(c: CarpetaEvidencia): void {
    this.carpetaActiva = c;
    this.actualizarDiasYEvidencias();
  }

  seleccionarFecha(fecha: string): void {
    this.fechaSeleccionada = fecha;
    this.actualizarDiasYEvidencias();
  }

  actualizarDiasYEvidencias(): void {
    // Estado del día actual
    this.estadoDiaActual = this.evidenciasService.verificarEstadoDia(
      this.fechaSeleccionada, 
      this.idEnfermeraSeleccionada, 
      this.carpetaActiva
    );

    // Cargar todas las evidencias de la carpeta seleccionada para la enfermera (ordenadas de más reciente a más antigua)
    this.evidencias = this.evidenciasService.getEvidencias(
      this.idEnfermeraSeleccionada, 
      this.carpetaActiva
    );

    this.cdr.detectChanges();
  }

  get puedeSubir(): boolean {
    // La subida de evidencias está siempre disponible cuando ellos quieran subirlo
    return true;
  }

  onFileSelected(event: any): void {
    const fileList: FileList | null = event?.target?.files;
    if (!fileList || fileList.length === 0) return;
    // Copiar a arreglo ANTES de limpiar el input (FileList es una colección viva en Chrome/Edge)
    const archivos: File[] = Array.from(fileList);
    if (event?.target) {
      event.target.value = '';
    }
    this.procesarArchivos(archivos);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.subiendo) {
      this.arrastrandoArchivo = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastrandoArchivo = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastrandoArchivo = false;
    if (this.subiendo) return;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.procesarArchivos(Array.from(files));
    }
  }

  async procesarArchivos(archivos: File[]): Promise<void> {
    if (!archivos || archivos.length === 0 || this.subiendo) return;

    this.subiendo = true;
    this.progresoSubida = `Guardando 1 de ${archivos.length}...`;
    this.cdr.detectChanges();

    const ahora = new Date();
    const fechaStr = ahora.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const horaExacta = ahora.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const fechaHoraFormateada = `${fechaStr} a las ${horaExacta} hrs`;

    const enf = this.enfermeraSeleccionada;
    const nombreEnf = enf?.nombre_completo || this.usuarioActual?.nombreCompleto || this.usuarioActual?.nombre || 'ENFERMERA';
    const zonaEnf = enf?.zona || this.usuarioActual?.zona || '11 LEON';
    const zsEnf = enf?.zs || this.usuarioActual?.zs || 5;

    let guardados = 0;
    const errores: string[] = [];

    try {
      for (let i = 0; i < archivos.length; i++) {
        const file = archivos[i];
        this.progresoSubida = archivos.length > 1
          ? `Guardando ${i + 1} de ${archivos.length}...`
          : `Guardando ${file.name}...`;
        this.cdr.detectChanges();

        try {
          const preparado = await this.evidenciasService.prepararArchivoSubida(file);
          const esFoto = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|heic)$/i.test(file.name);
          const esVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi)$/i.test(file.name);
          const tipoArchivo: 'foto' | 'video' | 'documento' = esFoto ? 'foto' : (esVideo ? 'video' : 'documento');

          const evidencia: EvidenciaArchivo = {
            id: `evd_${Date.now()}_${i}_${Math.floor(Math.random() * 1000)}`,
            idPersonalEnfermeria: Number(this.idEnfermeraSeleccionada),
            nombreEnfermera: nombreEnf,
            distrito: 'DISTRITO 03',
            zona: zonaEnf,
            zs: zsEnf,
            carpeta: this.carpetaActiva,
            fechaEvidencia: this.fechaSeleccionada || this.evidenciasService.getFechaHoy(),
            fechaHoraSubida: fechaHoraFormateada,
            timestampSubida: ahora.getTime() + i,
            nombreArchivo: file.name,
            tipoArchivo,
            mimeType: preparado.mimeType,
            tamanoBytes: preparado.tamanoBytes,
            tamanoFormateado: this.evidenciasService.formatearBytes(preparado.tamanoBytes),
            urlArchivo: preparado.urlArchivo,
            descripcion: (file as any).customDescripcion || '',
            subidaATiempo: true,
            esDocumentoGenerado: false
          };

          this.evidenciasService.guardarEvidencia(evidencia, preparado.blobParaIdb);
          guardados++;
        } catch (err) {
          console.error('Error procesando archivo:', file.name, err);
          errores.push(file.name);
        }
      }
    } finally {
      this.subiendo = false;
      this.progresoSubida = '';
      this.actualizarDiasYEvidencias();
      this.cdr.detectChanges();
    }

    if (guardados > 0) {
      Swal.fire({
        icon: errores.length > 0 ? 'warning' : 'success',
        title: guardados === 1 ? '¡Evidencia Registrada!' : '¡Evidencias Registradas!',
        html: `
          <p>Se ${guardados === 1 ? 'guardó' : 'guardaron'} <strong>${guardados}</strong> archivo(s) al instante.</p>
          ${errores.length > 0 ? `<p style="color:#b91c1c;font-size:12px;">No se pudieron leer: ${errores.join(', ')}</p>` : ''}
          <div style="margin-top: 10px; padding: 10px; background: #f8fafc; border-radius: 8px; font-size: 13px; text-align: left;">
            <p style="margin: 3px 0;">📅 <strong>Fecha registrada:</strong> ${fechaStr}</p>
            <p style="margin: 3px 0;">⏰ <strong>Hora exacta:</strong> ${horaExacta} hrs</p>
            <p style="margin: 3px 0;">📂 <strong>Carpeta:</strong> ${this.carpetaActiva}</p>
          </div>
        `,
        confirmButtonColor: '#7A192B',
        timer: 3200
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'No se pudo cargar el archivo',
        text: 'Verifica que el archivo no esté dañado o intenta nuevamente.',
        confirmButtonColor: '#7A192B'
      });
    }
  }

  // ============================================
  // CÁMARA EN VIVO (CON RESPALDO NATIVO MÓVIL)
  // ============================================
  async abrirCamaraEnVivo(): Promise<void> {
    if (this.subiendo) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.inputCamaraNativaRef?.nativeElement?.click();
      return;
    }

    this.mostrarModalCamara = true;
    this.fotoCapturadaPreview = null;
    this.camaraCargando = true;
    this.cdr.detectChanges();

    await this.iniciarStreamCamara();
  }

  private async iniciarStreamCamara(): Promise<void> {
    this.detenerStreamCamara();
    this.camaraCargando = true;
    this.cdr.detectChanges();

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: this.camaraFacingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
      } catch {
        // Fallback genérico si no soporta facingMode (webcams de escritorio)
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      this.camaraStream = stream;
      this.camaraCargando = false;
      this.cdr.detectChanges();

      setTimeout(() => {
        const videoEl = this.videoCamaraRef?.nativeElement;
        if (videoEl && this.camaraStream) {
          videoEl.srcObject = this.camaraStream;
          videoEl.play().catch(() => {});
        }
      }, 40);
    } catch (err) {
      console.warn('Cámara web no disponible o permiso denegado, usando selector nativo:', err);
      this.cerrarCamaraEnVivo();
      this.inputCamaraNativaRef?.nativeElement?.click();
    }
  }

  async cambiarCamara(): Promise<void> {
    this.camaraFacingMode = this.camaraFacingMode === 'environment' ? 'user' : 'environment';
    await this.iniciarStreamCamara();
  }

  capturarFotoEnVivo(): void {
    const videoEl = this.videoCamaraRef?.nativeElement;
    if (!videoEl || !videoEl.videoWidth) return;

    const canvas = document.createElement('canvas');
    const MAX_W = 1600;
    let w = videoEl.videoWidth;
    let h = videoEl.videoHeight;
    if (w > MAX_W) {
      h = Math.round((h * MAX_W) / w);
      w = MAX_W;
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(videoEl, 0, 0, w, h);
    this.fotoCapturadaPreview = canvas.toDataURL('image/jpeg', 0.85);
    this.detenerStreamCamara();
    this.cdr.detectChanges();
  }

  async repetirFoto(): Promise<void> {
    this.fotoCapturadaPreview = null;
    await this.iniciarStreamCamara();
  }

  guardarFotoCapturada(): void {
    if (!this.fotoCapturadaPreview) return;

    const ahora = new Date();
    const fechaStr = ahora.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const horaExacta = ahora.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const fechaHoraFormateada = `${fechaStr} a las ${horaExacta} hrs`;
    const stamp = `${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, '0')}${String(ahora.getDate()).padStart(2, '0')}_${String(ahora.getHours()).padStart(2, '0')}${String(ahora.getMinutes()).padStart(2, '0')}${String(ahora.getSeconds()).padStart(2, '0')}`;

    const enf = this.enfermeraSeleccionada;
    const nombreEnf = enf?.nombre_completo || this.usuarioActual?.nombreCompleto || this.usuarioActual?.nombre || 'ENFERMERA';
    const zonaEnf = enf?.zona || this.usuarioActual?.zona || '11 LEON';
    const zsEnf = enf?.zs || this.usuarioActual?.zs || 5;
    const approxBytes = Math.round((this.fotoCapturadaPreview.length * 3) / 4);

    const evidencia: EvidenciaArchivo = {
      id: `evd_cam_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      idPersonalEnfermeria: Number(this.idEnfermeraSeleccionada),
      nombreEnfermera: nombreEnf,
      distrito: 'DISTRITO 03',
      zona: zonaEnf,
      zs: zsEnf,
      carpeta: this.carpetaActiva,
      fechaEvidencia: this.fechaSeleccionada || this.evidenciasService.getFechaHoy(),
      fechaHoraSubida: fechaHoraFormateada,
      timestampSubida: ahora.getTime(),
      nombreArchivo: `Foto_Evidencia_${stamp}.jpg`,
      tipoArchivo: 'foto',
      mimeType: 'image/jpeg',
      tamanoBytes: approxBytes,
      tamanoFormateado: this.evidenciasService.formatearBytes(approxBytes),
      urlArchivo: this.fotoCapturadaPreview,
      descripcion: '',
      subidaATiempo: true,
      esDocumentoGenerado: false
    };

    this.evidenciasService.guardarEvidencia(evidencia);
    this.cerrarCamaraEnVivo();
    this.actualizarDiasYEvidencias();

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Foto guardada en evidencias',
      showConfirmButton: false,
      timer: 2600
    });
  }

  private detenerStreamCamara(): void {
    if (this.camaraStream) {
      this.camaraStream.getTracks().forEach(t => t.stop());
      this.camaraStream = null;
    }
  }

  cerrarCamaraEnVivo(): void {
    this.detenerStreamCamara();
    this.mostrarModalCamara = false;
    this.camaraCargando = false;
    this.fotoCapturadaPreview = null;
    this.cdr.detectChanges();
  }

  guardarNotaArchivo(file: EvidenciaArchivo): void {
    const ok = this.evidenciasService.actualizarDescripcion(file.id, file.descripcion || '');
    if (ok) {
      if (file.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(file)) {
        file.urlArchivo = this.evidenciasService.generarPdfInstitucional(file);
      }
      this.notaGuardadaId = file.id;
      setTimeout(() => {
        if (this.notaGuardadaId === file.id) {
          this.notaGuardadaId = null;
          this.cdr.detectChanges();
        }
      }, 2500);
      this.cdr.detectChanges();
    }
  }

  private revocarPdfBlobActual(): void {
    if (this.pdfBlobUrlActual) {
      URL.revokeObjectURL(this.pdfBlobUrlActual);
      this.pdfBlobUrlActual = null;
    }
  }

  ngOnDestroy(): void {
    this.revocarPdfBlobActual();
    this.detenerStreamCamara();
    this.evidenciasSub?.unsubscribe();
  }

  abrirLightbox(archivo: EvidenciaArchivo): void {
    const esGenerado = archivo.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(archivo);
    let url = archivo.urlArchivo;
    if (esGenerado) {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      archivo.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(archivo);
    } else if (!url || !url.trim() || url === '__IDB__') {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(archivo);
    }
    this.revocarPdfBlobActual();
    this.archivoSeleccionado = archivo;
    if (archivo.tipoArchivo === 'documento') {
      // Si es un PDF real subido por la enfermera, abrir directo en el visor PDF
      this.modoVisorDoc = esGenerado ? 'certificado' : 'pdf';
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
    this.mostrarModalLightbox = true;
  }

  cerrarLightbox(): void {
    this.mostrarModalLightbox = false;
    this.archivoSeleccionado = null;
    this.archivoUrlSegura = null;
    this.revocarPdfBlobActual();
  }

  descargarArchivo(archivo: EvidenciaArchivo): void {
    let url = archivo.urlArchivo;
    if (archivo.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(archivo)) {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      archivo.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(archivo);
    } else if (!url || !url.trim()) {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(archivo);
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
        a.download = archivo.nombreArchivo || 'documento_institucional.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `Descargando: ${archivo.nombreArchivo}`,
          showConfirmButton: false,
          timer: 2500
        });
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.download = archivo.nombreArchivo || 'documento_institucional';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (e) {
      console.error('Error descargando archivo:', e);
      abrirUrlExternaSegura(url);
    }
  }

  abrirEnNuevaPestana(archivo: EvidenciaArchivo): void {
    let url = archivo.urlArchivo;
    if (archivo.tipoArchivo === 'documento' && this.evidenciasService.debeRegenerarPdfInstitucional(archivo)) {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      archivo.esDocumentoGenerado = true;
      this.evidenciasService.actualizarEvidencia(archivo);
    } else if (!url || !url.trim()) {
      url = this.evidenciasService.generarPdfInstitucional(archivo);
      archivo.urlArchivo = url;
      this.evidenciasService.actualizarEvidencia(archivo);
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

  eliminarArchivo(archivo: EvidenciaArchivo): void {
    Swal.fire({
      title: '¿Eliminar evidencia?',
      text: `¿Deseas eliminar "${archivo.nombreArchivo}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((res) => {
      if (res.isConfirmed) {
        this.evidenciasService.eliminarEvidencia(archivo.id);
        this.actualizarDiasYEvidencias();
        Swal.fire('Eliminado', 'El archivo ha sido removido.', 'success');
      }
    });
  }

  exportarReporte(): void {
    const list = this.evidenciasService.getEvidencias(this.idEnfermeraSeleccionada);
    const data = list.map(e => ({
      'ID': e.id,
      'ENFERMERA': e.nombreEnfermera,
      'ZONA': e.zona,
      'CARPETA': e.carpeta,
      'FECHA EVIDENCIA': e.fechaEvidencia,
      'FECHA Y HORA SUBIDA': e.fechaHoraSubida,
      'ARCHIVO': e.nombreArchivo,
      'TIPO': e.tipoArchivo,
      'TAMAÑO': e.tamanoFormateado,
      'DESCRIPCION': e.descripcion || 'N/A'
    }));
    this.distritalService.exportarCSV(data, `REPORTE_EVIDENCIAS_${this.enfermeraSeleccionada?.nombre_completo || 'DISTRITO_03'}`);
  }

  navegarA(ruta: string): void {
    this.router.navigate([ruta]);
  }
}
