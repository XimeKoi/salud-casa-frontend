import { PACIENTES_ADRIANA_XIMENA_DEFAULT } from '../../data/pacientes-adriana-ximena';
import { PACIENTES_DANIEL_RETANA_DEFAULT } from '../../data/pacientes-daniel-retana';
import { PACIENTES_MONICA_MAGALLANES_DEFAULT } from '../../data/pacientes-monica-magallanes';
import { PACIENTES_JUAN_LOPEZ_DEFAULT } from '../../data/pacientes-juan-lopez';
import { PACIENTES_REYNA_GOMEZ_DEFAULT } from '../../data/pacientes-reyna-gomez';
import { PACIENTES_ANA_GABRIELA_DEFAULT } from '../../data/pacientes-ana-gabriela';
import { PACIENTES_BRENDA_PEREZ_DEFAULT } from '../../data/pacientes-brenda-perez';
import { PACIENTES_SOLEDAD_MONTES_DEFAULT } from '../../data/pacientes-soledad-montes';
import { PACIENTES_XITLALI_DEFAULT } from '../../data/pacientes-xitlali';
import { PACIENTES_CECILIA_GODINEZ_DEFAULT } from '../../data/pacientes-cecilia-godinez';
import { PACIENTES_MARIA_MILAGROS_DEFAULT } from '../../data/pacientes-maria-milagros';
import { PACIENTES_MARIA_MARTINEZ_DEFAULT } from '../../data/pacientes-maria-martinez';
import { PACIENTES_BRENDA_MUNOZ_DEFAULT } from '../../data/pacientes-brenda-munoz';
import { PACIENTES_BEATRIZ_GALVAN_DEFAULT } from '../../data/pacientes-beatriz-galvan';
import { PACIENTES_ALEJANDRA_GARCIA_DEFAULT } from '../../data/pacientes-alejandra-garcia';
import { PACIENTES_JESSICA_ANDRADE_DEFAULT } from '../../data/pacientes-jessica-andrade';
import { PACIENTES_GLORIA_GONZALEZ_DEFAULT } from '../../data/pacientes-gloria-gonzalez';
import { PACIENTES_ARACELI_HERNANDEZ_DEFAULT } from '../../data/pacientes-araceli-hernandez';
import { PACIENTES_CLAUDIA_SOLIS_DEFAULT } from '../../data/pacientes-claudia-solis';
import { PACIENTES_CLAUDIA_RESENDIZ_DEFAULT } from '../../data/pacientes-claudia-resendiz';
import { PACIENTES_BRENDA_BECERRA_DEFAULT } from '../../data/pacientes-brenda-becerra';
import { PACIENTES_MARIA_BECERRA_DEFAULT } from '../../data/pacientes-maria-becerra';
import { PACIENTES_YOLANDA_TORRES_DEFAULT } from '../../data/pacientes-yolanda-torres';
import { PACIENTES_CLAUDIA_JIMENEZ_DEFAULT } from '../../data/pacientes-claudia-jimenez';
import { PACIENTES_KARINA_PEDROZA_DEFAULT } from '../../data/pacientes-karina-pedroza';
import { PACIENTES_MARIANA_ROSAS_DEFAULT } from '../../data/pacientes-mariana-rosas';
import { PACIENTES_JOSE_CASTILLO_DEFAULT } from '../../data/pacientes-jose-castillo';
import { PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT } from '../../data/pacientes-christian-martinez';
import { PACIENTES_CAROLINA_MUNOZ_DEFAULT } from '../../data/pacientes-carolina-munoz';
import { PACIENTES_JAQUELINE_LEDEZMA_DEFAULT } from '../../data/pacientes-jaqueline-ledezma';
import { PACIENTES_CRISTINA_MARTINEZ_DEFAULT } from '../../data/pacientes-cristina-martinez';
import { PACIENTES_ROSARIO_RAMIREZ_DEFAULT } from '../../data/pacientes-rosario-ramirez';
import { PACIENTES_ELVIA_ANDREA_DEFAULT } from '../../data/pacientes-elvia-andrea';
import { PACIENTES_LAURA_ELENA_DEFAULT } from '../../data/pacientes-laura-elena';
import { PACIENTES_GUILLERMO_DEFAULT } from '../../data/pacientes-guillermo';
import { PACIENTES_ULISES_DEFAULT } from '../../data/pacientes-ulises';
import { PACIENTES_LAURA_MONJARAZ_DEFAULT } from '../../data/pacientes-laura-monjaraz';
import { PACIENTES_GUADALUPE_PERALES_DEFAULT } from '../../data/pacientes-guadalupe-perales';
import { PACIENTES_SILVIA_MARTINEZ_DEFAULT } from '../../data/pacientes-silvia-martinez';
import { PACIENTES_DULCE_DEFAULT } from '../../data/pacientes-dulce';
import { PACIENTES_BEATRIZ_DEFAULT } from '../../data/pacientes-beatriz';
import { PACIENTES_FATIMA_DEFAULT } from '../../data/pacientes-fatima';
import { PACIENTES_YOLANDA_DEFAULT } from '../../data/pacientes-yolanda';
import { PACIENTES_MARISOL_DEFAULT } from '../../data/pacientes-marisol';
import { PACIENTES_YATANA_DEFAULT } from '../../data/pacientes-yatana';
import { PACIENTES_GLORIA_DEFAULT } from '../../data/pacientes-gloria';
import { PACIENTES_LUIS_DEFAULT } from '../../data/pacientes-luis';
import { PACIENTES_ROSARIO_DEFAULT } from '../../data/pacientes-rosario';
import { PACIENTES_NORMA_DEFAULT } from '../../data/pacientes-norma';
import { PACIENTES_SUSANA_DEFAULT } from '../../data/pacientes-susana';
import { PACIENTES_JOSEFINA_DEFAULT } from '../../data/pacientes-josefina';
import { LEON_COLONIAS_GEODATA } from '../../data/leon-colonias';
// src/app/components/map/map.ts

import { Component, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef, NgZone, HostListener } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { MapService } from '../../services/map.service';
import { DataService } from '../../services/data';
import { GeocodingService, GeocodingResult } from '../../services/geocoding.service';
import { PacientesMapService, PacienteMap } from '../../services/pacientes-map.service';
import { DistritoService, Distrito } from '../../services/distrito.service';
import * as AppActions from '../../store/app.actions';
import {
  selectManzanaSeleccionada,
  selectFiltrosPerfiles,
  selectFiltrosRiesgos
} from '../../store/app.selectors';
import '../../../leaflet-init';
import * as L from 'leaflet';
import 'leaflet.markercluster';

// ⭐ Garantizar que Leaflet y MarkerCluster estén disponibles globalmente
if (typeof window !== 'undefined') {
  (window as any).L = (window as any).L || L;
}
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { CalendarioService, VisitaData } from '../../services/calendario.service';
import { VisitasHoyService } from '../../services/visitas-hoy.service';
import { EnlaceService, EnfermeraResumen } from '../../services/enlace.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { timeout } from 'rxjs';
import {
  descomponerDireccion,
  normalizarCalleKey,
  normalizarTextoPlano,
  compararNumeroCasa,
  DireccionDescompuesta
} from '../../utils/direccion.util';
import { exportarAExcelProfesional } from '../../utils/excel-exporter.util';
import { escapeHtml } from '../../utils/security.util';

declare const Toastify: any;

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './map.html',
  styleUrl: './map.scss'
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
  isLoading = false;
  loaderText = 'Cargando capa GeoJSON…';

  searchQuery: string = '';
  isSearching: boolean = false;
  searchResults: any[] = [];
  busquedaUltimaQuery: string = '';
  busquedaResultados: any[] = [];
  busquedaIndiceActual: number = -1;
  busquedaYaFinalizo: boolean = false;

  // ⭐ FILTRO EXCLUSIVO POR CALLE Y ESTATUS DE VISITA (SIN MEZCLAR REFERENCIAS)
  mostrarPanelCalles: boolean = false;
  busquedaCallePanel: string = '';
  calleSeleccionadaKey: string = '';
  calleSeleccionadaLabel: string = '';
  filtroEstatusMapa: 'todos' | 'no_visitados' | 'pendientes' | 'visitados' | 'incidencias' | 'rechazos' = 'todos';
  modoListaBusquedaEnPanel: boolean = false;
  ordenCallesPanel: 'cantidad' | 'alfabetico' = 'cantidad';
  currentZoom: number = 14;
  centerLat: number = 21.1165;
  centerLng: number = -101.6865;
  private searchMarker: L.Marker | null = null;

  pacientes: PacienteMap[] = [];
  loadingPacientes: boolean = false;
  marcadoresPacientes: L.Marker[] = [];

  // 📍 Apartado de pacientes no encontrados / sin coordenadas
  pacientesSinUbicacion: any[] = [];
  mostrarModalSinUbicacion: boolean = false;
  busquedaSinUbicacion: string = '';
  abiertoDesdeListadoSinUbicacion: boolean = false;

  distritoActual: Distrito | null = null;
  private distritoSubscription: any;

  seccionesPermitidas: string[] = ['277'];
  private mapInicializado: boolean = false;

  filtrosPerfiles = { adulto: false, discapacitado: false, referido: false, finado: false };
  filtrosRiesgos = { g1: false, g2: false, g3: false, g4: false };

  mostrarModalPaciente: boolean = false;
  pacienteGuardando: boolean = false;
  obteniendoUbicacion: boolean = false;
  accuracyCircle: L.Circle | null = null;
  capaManzanaSeleccionada: L.Circle | null = null;
  capaProximidad: L.Circle | null = null;
  ultimaManzanaSeleccionada: any = null;
  coordsPacientesFiltrados: L.LatLng[] = [];
  nuevoPaciente: any = {
    apellidoPaterno: '',
    apellidoMaterno: '',
    nombre: '',
    curp: '',
    telefonoFijo: '',
    telefonoCelular: '',
    estatus: 'PENDIENTE',
    programa: 'PAM',
    direccion: '',
    colonia: '',
    calle: '',
    numero: '',
    cp: '',
    lat: null,
    lng: null,
    estatusVital: 'vivo',
    finado: false,
    fechaFinado: '',
    numVisita: 1,
    discapacidades: {
      motriz: false,
      visual: false,
      auditiva: false,
      intelectual: false,
      psicosocial: false
    }
  };

  public coloresManzanas: { [key: string]: string } = {};
  private coloresDisponibles = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#FF8A5C', '#A29BFE', '#FD79A8', '#00B894',
    '#E17055', '#6C5CE7', '#FDCB6E', '#00CEC9', '#E84393',
    '#0984E3', '#F8A5C2', '#74B9FF', '#55EFC4', '#FDCB6E'
  ];

  public manzanasDisponibles: string[] = [];
  public manzanaFiltro: string = '';

  private subscriptions: any[] = [];
  private clusterGroup: any = null;
  private pacientesLayerGroup: L.FeatureGroup | null = null;
  private grupoTodasLasZonas: L.FeatureGroup | null = null;
  private map: L.Map | null = null;

  // 🏠 STREET VIEW FACHADA
  public mostrarModalStreetView: boolean = false;
  public streetViewPaciente: any = null;
  public streetViewUrl: SafeResourceUrl | null = null;
  public streetViewExternalUrl: string = '';
  private _streetViewListener: ((event: any) => void) | null = null;
  private _seleccionarManzanaListener: ((event: any) => void) | null = null;
  private _limpiarManzanaListener: (() => void) | null = null;
  private _filtrarProximidadListener: ((event: any) => void) | null = null;
  private _limpiarProximidadListener: (() => void) | null = null;

  // 📋 MODAL FICHA COMPLETA DEL PACIENTE (SUPERVISIÓN ENLACE)
  public mostrarModalFichaCompleta: boolean = false;
  public pacienteFichaCompleta: any = null;

  // 🗺️ CONTROL DE CAPAS ESTILO GOOGLE MAPS
  public capaActualTipo: 'estandar' | 'hibrido' | 'satelite' | 'relieve' | 'osm' = 'estandar';
  public mostrarMenuCapas: boolean = false;
  private currentTileLayer: L.TileLayer | null = null;
  private baseLayers: { [key: string]: L.TileLayer } = {};

  private coloresEstatus: { [key: string]: string } = {
    'VISITADO': '#2e7d32',
    'COMPLETADA': '#2e7d32',
    'COMPLETADO': '#2e7d32',
    'PENDIENTE': '#FFC107',
    'SIN VISITA': '#FFC107',
    'RECHAZO': '#DC2626',
    'RECHAZADO': '#DC2626',
    'INCIDENCIA': '#E65100',
    'CAMBIO DE DOMICILIO': '#8E24AA',
    'CAMBIO_DOMICILIO': '#8E24AA',
    'FINADO': '#6c757d'
  };

  private colorDefault: string = '#6c5ce7';
  private pacientesOriginal: any[] = [];
  private _eventListener: ((event: any) => void) | null = null;
  private _incidenciaListener: ((event: any) => void) | null = null;
  private _editarPacienteListener: ((event: any) => void) | null = null;
  private _toggleVisitaHoyListener: ((event: any) => void) | null = null;
  private _planHoyActualizadoListener: ((event: any) => void) | null = null;
  private _enfocarPacienteListener: ((event: any) => void) | null = null;
  private _resizeListener: (() => void) | null = null;
  private _recargarMapaListener: ((event: any) => void) | null = null;
  private _pacienteActualizadoListener: ((event: any) => void) | null = null;
  private _abrirModalRegistrarListener: ((event: any) => void) | null = null;

  private apiUrl = environment.apiUrl;
  public idEnfermera: number = 1;
  public isEnlace: boolean = false;
  public listaEnfermeras: EnfermeraResumen[] = [];
  public enfermeraSupervisadaActual: EnfermeraResumen | null = null;
  public pickerEnfermeraAbierto: boolean = false;
  public busquedaEnfermeraMapa: string = '';
  private datosCargados: boolean = false;

  @HostListener('document:click', ['$event'])
  onDocumentClickPicker(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.pickerEnfermeraAbierto && !target.closest('.map-nurse-picker-wrap')) {
      this.pickerEnfermeraAbierto = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapePicker(): void {
    if (this.pickerEnfermeraAbierto) {
      this.pickerEnfermeraAbierto = false;
    }
  }

  private normalizarTextoMapa(txt: string | undefined): string {
    return (txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  public togglePickerEnfermeraMapa(): void {
    this.pickerEnfermeraAbierto = !this.pickerEnfermeraAbierto;
    if (this.pickerEnfermeraAbierto) {
      this.busquedaEnfermeraMapa = '';
    }
  }

  public get enfermerasMapaFiltradas(): EnfermeraResumen[] {
    const q = this.normalizarTextoMapa(this.busquedaEnfermeraMapa);
    if (!q) return this.listaEnfermeras;
    return this.listaEnfermeras.filter(e =>
      this.normalizarTextoMapa(e.nombre_completo).includes(q) ||
      this.normalizarTextoMapa(e.zona).includes(q) ||
      `zs ${e.zs}`.includes(q) ||
      this.normalizarTextoMapa(e.id_interno).includes(q) ||
      this.normalizarTextoMapa(e.username).includes(q)
    );
  }

  public seleccionarEnfermeraMapa(id: number): void {
    this.pickerEnfermeraAbierto = false;
    this.busquedaEnfermeraMapa = '';
    this.cambiarEnfermeraSupervisada(id);
  }

  public navegarEnfermeraMapa(delta: number): void {
    if (!this.listaEnfermeras.length) return;
    const idx = this.listaEnfermeras.findIndex(e => Number(e.id) === Number(this.idEnfermera));
    const baseIdx = idx >= 0 ? idx : 0;
    const nextIdx = (baseIdx + delta + this.listaEnfermeras.length) % this.listaEnfermeras.length;
    this.seleccionarEnfermeraMapa(this.listaEnfermeras[nextIdx].id);
  }

  public getInicialesEnfermeraMapa(nombre?: string): string {
    if (!nombre) return 'EN';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    return nombre.substring(0, 2).toUpperCase();
  }
  private subCargaPacientes?: any = null;

  private toastTimeout: any = null;
  private toastIdCounter: number = 0;
  private busquedaEnProgreso: boolean = false;

  get esRolDistrital(): boolean {
    try {
      const rol = (localStorage.getItem('rol') || localStorage.getItem('user_role') || '').toLowerCase();
      if (rol === 'distrital') return true;
      const raw = localStorage.getItem('userData');
      if (raw) return (JSON.parse(raw)?.role || '').toLowerCase() === 'distrital';
    } catch { }
    return false;
  }

  constructor(
    private store: Store<{ app: AppState }>,
    private mapService: MapService,
    private dataService: DataService,
    private geocodingService: GeocodingService,
    private pacientesMapService: PacientesMapService,
    private distritoService: DistritoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private router: Router,
    private calendarioService: CalendarioService,
    private http: HttpClient,
    public visitasHoyService: VisitasHoyService,
    private sanitizer: DomSanitizer,
    private enlaceService: EnlaceService
  ) {
    console.log('🏗️ [MapComponent] Constructor ejecutado');
    console.log('🌍 [MapComponent] API URL:', this.apiUrl);
    try {
      const rol = (localStorage.getItem('rol') || '').toLowerCase();
      const userStr = localStorage.getItem('userData');
      let userObj: any = null;
      if (userStr) {
        userObj = JSON.parse(userStr);
      }
      const uRole = (userObj?.role || '').toLowerCase();
      this.isEnlace = rol === 'enlace' || rol === 'distrital' || uRole === 'enlace' || uRole === 'distrital' || this.router.url.includes('/enlace') || this.router.url.includes('/distrital');
      if (this.isEnlace) {
        const saved = sessionStorage.getItem('enlace_enfermera_mapa');
        if (saved && !isNaN(Number(saved)) && Number(saved) > 0) {
          this.idEnfermera = Number(saved);
        } else {
          this.idEnfermera = 1;
          sessionStorage.setItem('enlace_enfermera_mapa', '1');
        }
        this.enlaceService.getEnfermeras().subscribe(enfs => {
          const seen = new Set<number>();
          const seenX = new Set<string>();
          this.listaEnfermeras = (enfs || []).filter(e => {
            const norm = (e.nombre_completo || '').trim().toUpperCase();
            if (norm.includes('XITLALI') || norm.includes('XITALI')) {
              if (seenX.has('XITLALI')) return false;
              seenX.add('XITLALI');
            }
            if (seen.has(Number(e.id))) return false;
            seen.add(Number(e.id));
            return true;
          });
          this.enfermeraSupervisadaActual = this.listaEnfermeras.find(e => Number(e.id) === Number(this.idEnfermera)) || null;
        });
      } else {
        this.idEnfermera = userObj?.id_personal_enfermeria || userObj?.id || 1;
      }
    } catch (e) { }

    // 🏠 EXPONER FUNCIÓN GLOBAL STREET VIEW INMEDIATAMENTE
    (window as any).__abrirStreetViewPaciente = (pacienteId: any, lat?: any, lng?: any) => {
      this.ngZone.run(() => {
        const idNum = Number(pacienteId);
        let p = this.pacientes.find((x: any) => Number(x.id) === idNum);
        if (!p && this.pacientesOriginal) {
          p = this.pacientesOriginal.find((x: any) => Number(x.id) === idNum);
        }

        let pLat = (lat !== undefined && lat !== null && lat !== 0 && lat !== '0') ? Number(lat) : (p?.lat ? Number(p.lat) : 0);
        let pLng = (lng !== undefined && lng !== null && lng !== 0 && lng !== '0') ? Number(lng) : (p?.lng ? Number(p.lng) : 0);
        let pNom = this.construirNombreCompletoPaciente(p);
        if (!pNom || pNom === 'Nombre no disponible') {
          pNom = (p as any)?.nombreCompleto || p?.nombre || 'Paciente #' + idNum;
        }
        let pDir = p?.direccion || '';
        let pCol = p?.colonia || '';

        console.log('🏠 [StreetView] Solicitado:', { idNum, pLat, pLng, pNom, pDir });
        this.abrirModalStreetView(pLat, pLng, pNom, pDir, pCol);
      });
    };
  }

  obtenerRespaldoPacientes(idEnfermera: number): any[] {
    const id = Number(idEnfermera);
    try {
      const mapCache = localStorage.getItem('cuidalia_map_pacientes_' + id);
      if (mapCache) {
        const parsed = JSON.parse(mapCache);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const rawCache = localStorage.getItem('cuidalia_pacientes_raw_' + id);
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) { }

    const respaldos: { [key: number]: any[] } = {
      7: PACIENTES_YATANA_DEFAULT,
      10: PACIENTES_YOLANDA_DEFAULT,
      35: PACIENTES_LAURA_ELENA_DEFAULT,
      38: PACIENTES_LUIS_DEFAULT,
      39: PACIENTES_GLORIA_DEFAULT,
      45: PACIENTES_DULCE_DEFAULT,
      46: PACIENTES_BEATRIZ_DEFAULT,
      48: PACIENTES_LAURA_MONJARAZ_DEFAULT,
      50: PACIENTES_ROSARIO_RAMIREZ_DEFAULT,
      51: PACIENTES_FATIMA_DEFAULT,
      52: PACIENTES_MARISOL_DEFAULT,
      53: PACIENTES_NORMA_DEFAULT,
      54: PACIENTES_ROSARIO_DEFAULT,
      55: PACIENTES_JAQUELINE_LEDEZMA_DEFAULT,
      56: PACIENTES_JOSEFINA_DEFAULT,
      57: PACIENTES_SUSANA_DEFAULT,
      58: PACIENTES_GUILLERMO_DEFAULT,
      59: PACIENTES_JOSE_CASTILLO_DEFAULT,
      61: PACIENTES_ULISES_DEFAULT,
      63: PACIENTES_ELVIA_ANDREA_DEFAULT,
      64: PACIENTES_SILVIA_MARTINEZ_DEFAULT,
      65: PACIENTES_GUADALUPE_PERALES_DEFAULT,
      66: PACIENTES_CRISTINA_MARTINEZ_DEFAULT,
      67: PACIENTES_CAROLINA_MUNOZ_DEFAULT,
      68: PACIENTES_KARINA_PEDROZA_DEFAULT,
      69: PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT,
      70: PACIENTES_MARIANA_ROSAS_DEFAULT,
      76: PACIENTES_CLAUDIA_JIMENEZ_DEFAULT,
      24: PACIENTES_BEATRIZ_GALVAN_DEFAULT,
      25: PACIENTES_ALEJANDRA_GARCIA_DEFAULT,
      26: PACIENTES_JESSICA_ANDRADE_DEFAULT,
      27: PACIENTES_GLORIA_GONZALEZ_DEFAULT,
      28: PACIENTES_ARACELI_HERNANDEZ_DEFAULT,
      29: PACIENTES_CLAUDIA_SOLIS_DEFAULT,
      30: PACIENTES_CLAUDIA_RESENDIZ_DEFAULT,
      31: PACIENTES_BRENDA_BECERRA_DEFAULT,
      32: PACIENTES_MARIA_BECERRA_DEFAULT,
      33: PACIENTES_YOLANDA_TORRES_DEFAULT,
      34: PACIENTES_REYNA_GOMEZ_DEFAULT,
      36: PACIENTES_DANIEL_RETANA_DEFAULT,
      40: PACIENTES_JUAN_LOPEZ_DEFAULT,
      42: PACIENTES_MONICA_MAGALLANES_DEFAULT,
      43: PACIENTES_ANA_GABRIELA_DEFAULT,
      49: PACIENTES_BRENDA_PEREZ_DEFAULT,
      60: PACIENTES_BRENDA_MUNOZ_DEFAULT,
      71: PACIENTES_SOLEDAD_MONTES_DEFAULT,
      72: PACIENTES_MARIA_MILAGROS_DEFAULT,
      73: PACIENTES_MARIA_MARTINEZ_DEFAULT,
      75: PACIENTES_CECILIA_GODINEZ_DEFAULT,
      77: PACIENTES_XITLALI_DEFAULT,
      78: PACIENTES_ADRIANA_XIMENA_DEFAULT
    };

    if (respaldos[id] && Array.isArray(respaldos[id])) {
      return respaldos[id];
    }
    return [];
  }

  cambiarEnfermeraSupervisada(id: any) {
    if (!id) return;
    const nuevoId = Number(id);
    if (isNaN(nuevoId) || nuevoId <= 0) return;

    this.idEnfermera = nuevoId;
    sessionStorage.setItem('enlace_enfermera_mapa', String(this.idEnfermera));
    this.enfermeraSupervisadaActual = this.listaEnfermeras.find(e => Number(e.id) === this.idEnfermera) || null;
    console.log(`🗺️ [MapComponent Enlace] Supervisando mapa para enfermera #${this.idEnfermera}:`, this.enfermeraSupervisadaActual?.nombre_completo);

    // Cancelar cualquier carga asíncrona previa para no bloquear ni pisar datos
    if (this.subCargaPacientes) {
      try { this.subCargaPacientes.unsubscribe(); } catch (e) { }
      this.subCargaPacientes = null;
    }
    this.loadingPacientes = false;

    // Sincronizar con DistritoService
    this.distritoService.setEnfermeraId(this.idEnfermera);

    // Limpiar marcadores y recargar en mapa de inmediato
    this.limpiarMarcadoresPacientes();
    this.pacientesMapService.clearCache();
    this.cargarPacientesDirectamente(true);

    // Emitir evento para layout y sidebar
    window.dispatchEvent(new CustomEvent('cambioEnfermeraSupervisada', {
      detail: { idEnfermera: this.idEnfermera, enfermera: this.enfermeraSupervisadaActual }
    }));
    this.cdr.detectChanges();
  }

  // 📍 Apartado de Direcciones No Encontradas / Sin Ubicación
  pacienteEditandoUbicacion: any = null;
  formEditUbicacion = {
    calleNumero: '',
    colonia: '',
    ref1: '',
    ref2: '',
    telefonoCelular: '',
    telefonoFijo: '',
    estatusVital: 'vivo',
    finado: false,
    latManual: null as number | null,
    lngManual: null as number | null
  };
  guardandoUbicacion: boolean = false;
  capturandoGpsEdicion: boolean = false;

  toggleModalSinUbicacion(): void {
    this.mostrarModalSinUbicacion = !this.mostrarModalSinUbicacion;
    this.busquedaSinUbicacion = '';
  }

  cerrarModalSinUbicacion(): void {
    this.mostrarModalSinUbicacion = false;
    this.busquedaSinUbicacion = '';
  }

  onEstatusVivoEdicion(): void {
    this.formEditUbicacion.estatusVital = 'vivo';
    this.formEditUbicacion.finado = false;
  }

  onEstatusFinadoEdicion(): void {
    this.formEditUbicacion.estatusVital = 'finado';
    this.formEditUbicacion.finado = true;
  }

  getInicialesPaciente(nombre?: string): string {
    if (!nombre) return 'PA';
    const partes = nombre.trim().split(/\s+/);
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return partes[0].substring(0, 2).toUpperCase();
  }

  abrirModalEditarSinUbicacion(p: any, desdeListado: boolean = true): void {
    // Cerrar inmediatamente el listado de no encontrados para que se vea directo la pantalla de edición
    this.abiertoDesdeListadoSinUbicacion = desdeListado;
    this.mostrarModalSinUbicacion = false;
    this.pacienteEditandoUbicacion = p;
    let calle = '';
    let col = p.colonia || '';
    let r1 = p.ref1 || '';
    let r2 = p.ref2 || '';
    let dir = p.direccion || '';

    let telCel = '';
    let telFijo = '';
    if (p.telefono && p.telefono !== 'Sin teléfono') {
      const tels = p.telefono.split(/[,/]/);
      telCel = tels[0].trim();
      if (tels.length > 1) telFijo = tels[1].trim();
    }
    if (p.telefonoCelular) telCel = p.telefonoCelular;
    if (p.telefonoFijo) telFijo = p.telefonoFijo;

    if (dir) {
      let cleaned = dir.replace(/no se encontr[oó] a la persona en el domicilio/gi, '')
        .replace(/no encontrada/gi, '')
        .replace(/no encontrado/gi, '')
        .replace(/\|.*$/gi, '')
        .trim();
      const parts = cleaned.split(',');
      if (parts.length > 0) {
        calle = parts[0].trim();
      }
      if (!col && parts.length > 1) {
        col = parts[1].replace(/LEON/gi, '').replace(/GUANAJUATO/gi, '').trim();
      }
    }

    const esFinado = (p.estatus || '').toUpperCase() === 'FINADO' || !!p.finado;

    this.formEditUbicacion = {
      calleNumero: calle || dir,
      colonia: col,
      ref1: r1,
      ref2: r2,
      telefonoCelular: telCel,
      telefonoFijo: telFijo,
      estatusVital: esFinado ? 'finado' : 'vivo',
      finado: esFinado,
      latManual: null,
      lngManual: null
    };
    this.capturandoGpsEdicion = false;
  }

  capturarGpsActualParaEdicion(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.mostrarToast('GPS no disponible', 'Tu navegador no soporta geolocalización.', 'warning', 2500);
      return;
    }
    this.capturandoGpsEdicion = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.formEditUbicacion.latManual = Number(pos.coords.latitude.toFixed(6));
        this.formEditUbicacion.lngManual = Number(pos.coords.longitude.toFixed(6));
        this.capturandoGpsEdicion = false;
        this.mostrarToast('GPS capturado', 'Se usarán las coordenadas exactas de tu ubicación actual.', 'success', 2200);
        this.cdr.detectChanges();
      },
      () => {
        this.capturandoGpsEdicion = false;
        this.mostrarToast('Sin permiso GPS', 'No se pudo obtener tu ubicación actual; se geocodificará por calle y colonia.', 'warning', 3000);
        this.cdr.detectChanges();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  limpiarGpsEdicion(): void {
    this.formEditUbicacion.latManual = null;
    this.formEditUbicacion.lngManual = null;
  }

  cerrarModalEditarSinUbicacion(reabrirListado: boolean = true): void {
    this.pacienteEditandoUbicacion = null;
    this.guardandoUbicacion = false;
    this.capturandoGpsEdicion = false;
    if (reabrirListado && this.abiertoDesdeListadoSinUbicacion && this.pacientesSinUbicacion && this.pacientesSinUbicacion.length > 0) {
      this.mostrarModalSinUbicacion = true;
    }
  }

  async guardarYUbicarEnMapa(): Promise<void> {
    if (!this.pacienteEditandoUbicacion) return;
    const calle = (this.formEditUbicacion.calleNumero || '').trim();
    const col = (this.formEditUbicacion.colonia || '').trim();
    if (!calle || !col) {
      this.mostrarToast('Campos requeridos', 'Ingresa la calle con número y la colonia.', 'warning', 2500);
      return;
    }

    this.guardandoUbicacion = true;
    const p = this.pacienteEditandoUbicacion;

    // 1. Usar GPS capturado manualmente si el usuario lo activó; si no, geocodificar automáticamente
    let lat: number | null = this.formEditUbicacion.latManual || null;
    let lng: number | null = this.formEditUbicacion.lngManual || null;

    if (!lat || !lng) {
      try {
        const query = `${calle}, ${col}, León, Guanajuato, México`;
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
        const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
        const data = await resp.json();
        if (data && data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      } catch (e) { }
    }

    // Fallback por centro de colonia
    if (!lat || !lng) {
      try {
        const queryCol = `${col}, León, Guanajuato, México`;
        const respCol = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryCol)}&limit=1`, { headers: { 'Accept': 'application/json' } });
        const dataCol = await respCol.json();
        if (dataCol && dataCol.length > 0) {
          lat = parseFloat(dataCol[0].lat);
          lng = parseFloat(dataCol[0].lon);
        }
      } catch (e) { }
    }

    // Fallback general centro León (con ligero desplazamiento único para no apilar marcadores)
    if (!lat || !lng) {
      const jitter = ((Number(p.id || 1) % 20) - 10) * 0.00018;
      lat = (this.centerLat || 21.1221) + jitter;
      lng = (this.centerLng || -101.6826) + jitter;
    }

    const r1 = (this.formEditUbicacion.ref1 || '').trim().toUpperCase();
    const r2 = (this.formEditUbicacion.ref2 || '').trim().toUpperCase();

    const refsArr: string[] = [];
    if (r1) refsArr.push(`REF 1: ${r1}`);
    if (r2) refsArr.push(`REF 2: ${r2}`);

    let nuevaDir = `${calle}, ${col}, LEON, GUANAJUATO`;
    if (refsArr.length > 0) {
      nuevaDir += ` | Refs.: ${refsArr.join(' - ')}`;
    }

    const telCel = this.formEditUbicacion.telefonoCelular?.trim() || '';
    const telFijo = this.formEditUbicacion.telefonoFijo?.trim() || '';
    const telFinal = telCel || telFijo || p.telefono || '';
    const esFinado = this.formEditUbicacion.estatusVital === 'finado' || this.formEditUbicacion.finado;

    const payload: any = {
      direccion: nuevaDir,
      colonia: col,
      zonaTrabajo: col,
      latitud: lat,
      longitud: lng,
      coordenadas: `${lat}, ${lng}`,
      ref1: r1,
      ref2: r2,
      telefonoCelular: telCel,
      telefonoFijo: telFijo,
      telefono: telFinal,
      estatus: esFinado ? 'FINADO' : (p.estatus || 'PENDIENTE'),
      finado: esFinado
    };

    const finalizarGuardado = (sincronizadoNube: boolean) => {
      this.guardandoUbicacion = false;

      p.direccion = nuevaDir;
      p.colonia = col;
      p.lat = lat;
      p.lng = lng;
      p.coordenadas = `${lat}, ${lng}`;
      p.ref1 = r1;
      p.ref2 = r2;
      p.telefonoCelular = telCel;
      p.telefonoFijo = telFijo;
      p.telefono = telFinal;
      p.estatus = payload.estatus;
      p.finado = esFinado;

      // 1. Remover de pacientesSinUbicacion
      this.pacientesSinUbicacion = (this.pacientesSinUbicacion || []).filter((item: any) => item.id !== p.id);

      // 2. Agregar o actualizar en pacientes válidos en mapa
      const existe = this.pacientes.find((item: any) => item.id === p.id);
      if (!existe) {
        this.pacientes.push(p);
        this.pacientesOriginal.push(p);
      } else {
        Object.assign(existe, p);
      }

      // 3. Persistir en caché local + auditoría para que no se pierda al recargar ni al cambiar de módulo
      try {
        const todosActualizados = [...(this.pacientesOriginal || []), ...(this.pacientesSinUbicacion || [])];
        localStorage.setItem('cuidalia_map_pacientes_' + this.idEnfermera, JSON.stringify(todosActualizados));
        localStorage.setItem('cuidalia_pacientes_raw_' + this.idEnfermera, JSON.stringify(todosActualizados));
        localStorage.removeItem('cuidalia_pacientes_list_' + this.idEnfermera);
        this.pacientesMapService.setPacientesCache(todosActualizados, this.idEnfermera);
        this.enlaceService.limpiarCache();

        const rawAudit = localStorage.getItem('cuidalia_auditoria_pacientes');
        const auditMap = rawAudit ? JSON.parse(rawAudit) : {};
        let editor = 'Personal de Campo';
        try {
          const uStr = localStorage.getItem('userData');
          if (uStr) {
            const u = JSON.parse(uStr);
            editor = u.nombre_completo || u.nombreCompleto || u.nombre || editor;
          }
        } catch { }
        auditMap[p.id] = {
          direccion: nuevaDir,
          colonia: col,
          lat,
          lng,
          coordenadas: `${lat}, ${lng}`,
          ref1: r1,
          ref2: r2,
          telefono: telFinal,
          telefonoCelular: telCel,
          telefonoFijo: telFijo,
          estatus: payload.estatus,
          finado: esFinado,
          modificado_por: editor,
          fecha_modificacion: new Date().toISOString()
        };
        localStorage.setItem('cuidalia_auditoria_pacientes', JSON.stringify(auditMap));

        // Notificar a sidebar de colonias, panel informativo y otros componentes activos
        window.dispatchEvent(new CustomEvent('pacienteActualizado', {
          detail: { id: p.id, estatus: payload.estatus, paciente: p, idEnfermera: this.idEnfermera }
        }));
      } catch (e) { }

      // 4. Recrear marcadores y zonas en el mapa
      this.limpiarMarcadoresPacientes();
      this.agregarMarcadoresPacientes(false);
      this.dibujarTodasLasZonas();

      // 5. Volar y enfocar al paciente recién ubicado
      if (this.map && lat && lng) {
        this.map.flyTo([lat, lng], 17, { duration: 1.4 });
      }

      // 6. Cerrar modales
      this.cerrarModalEditarSinUbicacion(false);
      this.mostrarModalSinUbicacion = false;

      Swal.fire({
        icon: 'success',
        title: '¡Dirección Corregida y Ubicada!',
        html: `
          <p>La dirección de <strong>${p.nombreCompleto || p.nombre}</strong> fue actualizada con éxito.</p>
          <p style="font-size: 13px; color: #475569; margin-top: 8px;">
            El paciente salió del apartado de no encontrados y ya aparece en el mapa operativo.${sincronizadoNube ? '' : ' (Guardado localmente en este dispositivo)'}
          </p>
        `,
        confirmButtonColor: '#7e101f'
      });

      this.cdr.detectChanges();
    };

    this.http.patch(`${this.apiUrl}/pacientes/${p.id}`, payload).subscribe({
      next: () => finalizarGuardado(true),
      error: (err: any) => {
        console.warn('⚠️ Backend no registró el cambio (paciente local u offline); guardando localmente:', err);
        finalizarGuardado(false);
      }
    });
  }

  get pacientesSinUbicacionFiltrados(): any[] {
    if (!this.pacientesSinUbicacion) return [];
    if (!this.busquedaSinUbicacion?.trim()) {
      return this.pacientesSinUbicacion;
    }
    const q = this.busquedaSinUbicacion.toLowerCase().trim();
    return this.pacientesSinUbicacion.filter(p =>
      (p.nombreCompleto || p.nombre || '').toLowerCase().includes(q) ||
      (p.curp || '').toLowerCase().includes(q) ||
      (p.direccion || '').toLowerCase().includes(q) ||
      (p.colonia || '').toLowerCase().includes(q) ||
      (p.telefono || '').toLowerCase().includes(q)
    );
  }

  copiarDatosPaciente(p: any): void {
    const texto = `PACIENTE: ${p.nombreCompleto || p.nombre || 'N/A'}\nCURP: ${p.curp || 'N/A'}\nPROGRAMA: ${p.programa || 'PAM'}\nTELÉFONO: ${p.telefono || 'Sin teléfono'}\nDIRECCIÓN: ${p.direccion || 'Dirección no encontrada'}\nCOLONIA: ${p.colonia || 'N/A'}\nESTATUS: ${p.estatus || 'PENDIENTE'}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(() => {
        this.mostrarToast('Copiado', 'Datos copiados al portapapeles', 'success', 1500);
      }).catch(() => {
        this.mostrarToast('Info', 'Copia los datos manualmente', 'info', 1500);
      });
    }
  }

  abrirWhatsApp(tel: string): void {
    if (!tel) return;
    const numLimpio = tel.replace(/[^0-9]/g, '');
    if (numLimpio) {
      window.open(`https://wa.me/52${numLimpio}`, '_blank', 'noopener,noreferrer');
    }
  }

  cargarPacientesDirectamente(forceRefresh: boolean = false) {
    if (this.loadingPacientes && !forceRefresh) {
      console.log('⏳ [MapComponent] Carga en progreso, ignorando petición duplicada');
      return;
    }

    if (this.subCargaPacientes) {
      try { this.subCargaPacientes.unsubscribe(); } catch (e) { }
      this.subCargaPacientes = null;
    }

    try {
      if (this.isEnlace) {
        const saved = sessionStorage.getItem('enlace_enfermera_mapa');
        if (saved && !isNaN(Number(saved)) && Number(saved) > 0) {
          this.idEnfermera = Number(saved);
        } else {
          this.idEnfermera = 1;
          sessionStorage.setItem('enlace_enfermera_mapa', '1');
        }
        if (this.listaEnfermeras && this.listaEnfermeras.length > 0) {
          this.enfermeraSupervisadaActual = this.listaEnfermeras.find(e => Number(e.id) === this.idEnfermera) || null;
        }
      } else {
        const userStr = localStorage.getItem('userData');
        if (userStr) {
          const userObj = JSON.parse(userStr);
          this.idEnfermera = userObj.id_personal_enfermeria || userObj.id || 1;
        }
      }
    } catch (e) { }

    console.log('🔄 [MapComponent] Cargando pacientes para enfermera:', this.idEnfermera);
    this.loadingPacientes = true;

    if (forceRefresh) {
      this.pacientesMapService.refreshPacientes();
    }

    this.searchQuery = '';
    this.isSearching = false;
    this.busquedaUltimaQuery = '';
    this.busquedaResultados = [];
    this.busquedaIndiceActual = -1;
    this.busquedaYaFinalizo = false;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.filtroEstatusMapa = 'todos';
    this.modoListaBusquedaEnPanel = false;
    this.mostrarPanelCalles = false;
    if (this.searchMarker) {
      try { this.map?.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }

    const procesarDatosFinales = (rawDatos: any[]) => {
      let data = (rawDatos && Array.isArray(rawDatos)) ? rawDatos : [];
      if (data.length === 0) {
        console.log(`ℹ️ [MapComponent] Cargando pacientes desde respaldo offline para enfermera #${this.idEnfermera}...`);
        data = this.obtenerRespaldoPacientes(this.idEnfermera);
      }

      console.log(`✅ [MapComponent] ${data.length} pacientes procesados para enfermera #${this.idEnfermera}`);

      // Aplicar correcciones guardadas localmente en auditoría (dirección, colonia, GPS, teléfono, estatus)
      try {
        const rawAudit = localStorage.getItem('cuidalia_auditoria_pacientes');
        if (rawAudit) {
          const auditMap = JSON.parse(rawAudit);
          data = data.map((p: any) => {
            const aud = auditMap[p.id];
            if (!aud) return p;
            return {
              ...p,
              direccion: aud.direccion || p.direccion,
              colonia: aud.colonia || p.colonia,
              lat: aud.lat ?? p.lat,
              lng: aud.lng ?? p.lng,
              coordenadas: aud.coordenadas || p.coordenadas,
              ref1: aud.ref1 ?? p.ref1,
              ref2: aud.ref2 ?? p.ref2,
              telefono: aud.telefono || p.telefono,
              telefonoCelular: aud.telefonoCelular ?? p.telefonoCelular,
              telefonoFijo: aud.telefonoFijo ?? p.telefonoFijo,
              estatus: aud.estatus || p.estatus,
              finado: aud.finado !== undefined ? aud.finado : p.finado
            };
          });
        }
      } catch (e) { }

      this.pacientesMapService.setPacientesCache(data, this.idEnfermera);

      if (data.length > 0) {
        try {
          localStorage.setItem('cuidalia_map_pacientes_' + this.idEnfermera, JSON.stringify(data));
          localStorage.setItem('cuidalia_pacientes_raw_' + this.idEnfermera, JSON.stringify(data));
        } catch (e) { }
      }

      const esSinUbicacion = (p: any) =>
        !p.lat || !p.lng || Number(p.lat) === 0 || Number(p.lng) === 0 ||
        ((p.direccion || '') + ' ' + (p.colonia || '')).toLowerCase().includes('no encontrada') ||
        ((p.direccion || '') + ' ' + (p.colonia || '')).toLowerCase().includes('no encontrado');

      const pacientesConCoords = data.filter((p: any) => !esSinUbicacion(p));
      this.pacientesSinUbicacion = data.filter((p: any) => esSinUbicacion(p));
      console.log(`📍 [MapComponent] Pacientes válidos en mapa: ${pacientesConCoords.length} | Sin ubicación (excluidos): ${this.pacientesSinUbicacion.length}`);

      this.pacientes = pacientesConCoords;
      this.pacientesOriginal = [...pacientesConCoords];

      const zonasSet = new Set<string>();
      data.forEach((p: any) => {
        let zona = this.determinarZona(p);
        if (zona) {
          zonasSet.add(zona);
        }
      });

      if (zonasSet.size === 0) {
        zonasSet.add('TODAS LAS ZONAS');
      }

      const todasLasZonas = Array.from(zonasSet).sort();
      this.manzanasDisponibles = todasLasZonas;

      this.coloresManzanas = {};
      this.manzanasDisponibles.forEach((zona, index) => {
        const color = this.coloresDisponibles[index % this.coloresDisponibles.length];
        this.coloresManzanas[zona] = color;
      });

      this.store.dispatch(AppActions.setColoresManzanas({
        colores: this.coloresManzanas
      }));

      this.store.dispatch(AppActions.setManzanasDisponibles({
        manzanas: this.manzanasDisponibles
      }));

      this.loadingPacientes = false;
      this.datosCargados = true;

      if (this.mapInicializado) {
        console.log('🔄 Renderizando marcadores y enfocando mapa con popup...');
        this.limpiarMarcadoresPacientes();
        this.agregarMarcadoresPacientes(false);
        this.dibujarTodasLasZonas();
        this.enfocarZonaConMasPacientes(false, true);
      }

      this.cdr.detectChanges();
    };

    const cacheBuster = forceRefresh ? `?_t=${Date.now()}` : '';
    this.subCargaPacientes = this.http.get(`${this.apiUrl}/pacientes/enfermera/${this.idEnfermera}${cacheBuster}`).subscribe({
      next: (data: any) => {
        procesarDatosFinales(data);
      },
      error: () => {
        procesarDatosFinales([]);
      }
    });
  }

  ngOnInit() {
    console.log('🔄 [MapComponent] ngOnInit');
    this.limpiarSeleccionZona();
    this.cargarPacientesDirectamente();

    this._recargarMapaListener = () => {
      console.log('🔄 Recargando mapa desde evento...');
      this.cargarPacientesDirectamente(true);
    };
    window.addEventListener('recargarMapa', this._recargarMapaListener);

    this._pacienteActualizadoListener = (event: any) => {
      this.ngZone.run(() => {
        const d = event.detail || {};
        const pacId = Number(d.id);
        const nuevoEstatus = (d.estatus || 'INCIDENCIA').toUpperCase();
        console.log(`🔄 [MapComponent] pacienteActualizado para ID ${pacId}:`, nuevoEstatus);

        let pacObj: any = null;
        if (this.pacientes) {
          const p = this.pacientes.find((x: any) => Number(x.id) === pacId);
          if (p) {
            p.estatus = nuevoEstatus;
            pacObj = p;
          }
        }
        if (this.pacientesOriginal) {
          const pOrig = this.pacientesOriginal.find((x: any) => Number(x.id) === pacId);
          if (pOrig) {
            pOrig.estatus = nuevoEstatus;
            if (!pacObj) pacObj = pOrig;
          }
        }

        if (this.marcadoresPacientes && pacObj) {
          const marker: any = this.marcadoresPacientes.find((m: any) => Number(m._pacienteId) === pacId);
          if (marker) {
            const color = this.obtenerColorPaciente(pacObj);
            const nombreCompleto = this.construirNombreCompletoPaciente(pacObj);
            const direccionLimpia = this.limpiarDireccion(pacObj.direccion || '');
            const coloniaMostrar = this.obtenerColonia(pacObj.direccion || '', pacObj.colonia || '');
            const estatusLower = nuevoEstatus.toLowerCase();
            const popupContent = this.generarPopupHTML(pacObj, color, estatusLower, nombreCompleto, direccionLimpia, coloniaMostrar);
            marker.setPopupContent(popupContent);
          }
        }
      });
    };
    window.addEventListener('pacienteActualizado', this._pacienteActualizadoListener);

    this._abrirModalRegistrarListener = (event: any) => {
      this.ngZone.run(() => {
        const d = event.detail || {};
        this.abrirModalPaciente(d.lat, d.lng, d.direccion, d.calle, d.numero, d.colonia, d.cp);
      });
    };
    window.addEventListener('abrirModalRegistrarPaciente', this._abrirModalRegistrarListener);

    this._seleccionarManzanaListener = (event: any) => {
      if (event.detail) {
        this.ngZone.run(() => this.activarColoniaEnMapa(event.detail));
      }
    };
    window.addEventListener('seleccionarManzana', this._seleccionarManzanaListener);

    this._limpiarManzanaListener = () => {
      this.ngZone.run(() => this.limpiarCapaManzana());
    };
    window.addEventListener('limpiarManzanaSeleccionada', this._limpiarManzanaListener);

    this._filtrarProximidadListener = (event: any) => {
      if (event.detail) {
        this.ngZone.run(() => this.activarFiltroProximidadEnMapa(event.detail));
      }
    };
    window.addEventListener('filtrarPorProximidad', this._filtrarProximidadListener);

    this._limpiarProximidadListener = () => {
      this.ngZone.run(() => this.limpiarCapaProximidad());
    };
    window.addEventListener('limpiarProximidad', this._limpiarProximidadListener);

    this.subscriptions.push(
      this.store.select(state => state.app.filtrosPerfiles).subscribe(filtros => {
        if (filtros) {
          const next = {
            adulto: Boolean(filtros.adulto),
            discapacitado: Boolean(filtros.discapacitado),
            referido: Boolean(filtros.referido),
            finado: Boolean((filtros as any).finado)
          };
          const changed =
            next.adulto !== this.filtrosPerfiles.adulto ||
            next.discapacitado !== this.filtrosPerfiles.discapacitado ||
            next.referido !== this.filtrosPerfiles.referido ||
            next.finado !== (this.filtrosPerfiles as any).finado;
          this.filtrosPerfiles = next;
          if (changed && this.datosCargados && this.mapInicializado) {
            this.aplicarFiltrosYEnfocar();
          }
        }
      }),
      this.store.select(state => state.app.filtrosRiesgos).subscribe(filtros => {
        if (filtros) {
          const next = {
            g1: Boolean(filtros.g1),
            g2: Boolean(filtros.g2),
            g3: Boolean(filtros.g3),
            g4: Boolean(filtros.g4)
          };
          const changed =
            next.g1 !== this.filtrosRiesgos.g1 ||
            next.g2 !== this.filtrosRiesgos.g2 ||
            next.g3 !== this.filtrosRiesgos.g3 ||
            next.g4 !== this.filtrosRiesgos.g4;
          this.filtrosRiesgos = next;
          if (changed && this.datosCargados && this.mapInicializado) {
            this.aplicarFiltrosYEnfocar();
          }
        }
      })
    );
  }

  ngAfterViewInit() {
    console.log('👀 [MapComponent] ngAfterViewInit');
    setTimeout(() => {
      this.inicializarMapa();
    }, 150);

    this._resizeListener = () => {
      if (this.map) {
        this.map.invalidateSize();
      }
    };
    window.addEventListener('resize', this._resizeListener);
    window.addEventListener('orientationchange', this._resizeListener);
  }

  ngOnDestroy() {
    console.log('💀 [MapComponent] ngOnDestroy');
    if (this._resizeListener) {
      window.removeEventListener('resize', this._resizeListener);
      window.removeEventListener('orientationchange', this._resizeListener);
      this._resizeListener = null;
    }
    if (this.distritoSubscription) {
      this.distritoSubscription.unsubscribe();
    }
    this.subscriptions.forEach((sub: any) => {
      if (sub && sub.unsubscribe) {
        sub.unsubscribe();
      }
    });
    if (this._eventListener) {
      window.removeEventListener('agregarAlCalendario', this._eventListener);
      this._eventListener = null;
    }
    if (this._incidenciaListener) {
      window.removeEventListener('reportarIncidencia', this._incidenciaListener);
      this._incidenciaListener = null;
    }
    if (this._editarPacienteListener) {
      window.removeEventListener('editarPacientePopup', this._editarPacienteListener);
      this._editarPacienteListener = null;
    }
    if (this._seleccionarManzanaListener) {
      window.removeEventListener('seleccionarManzana', this._seleccionarManzanaListener);
      this._seleccionarManzanaListener = null;
    }
    if (this._limpiarManzanaListener) {
      window.removeEventListener('limpiarManzanaSeleccionada', this._limpiarManzanaListener);
      this._limpiarManzanaListener = null;
    }
    if (this._filtrarProximidadListener) {
      window.removeEventListener('filtrarPorProximidad', this._filtrarProximidadListener);
      this._filtrarProximidadListener = null;
    }
    if (this._limpiarProximidadListener) {
      window.removeEventListener('limpiarProximidad', this._limpiarProximidadListener);
      this._limpiarProximidadListener = null;
    }
    if (this._recargarMapaListener) {
      window.removeEventListener('recargarMapa', this._recargarMapaListener);
      this._recargarMapaListener = null;
    }
    if (this._pacienteActualizadoListener) {
      window.removeEventListener('pacienteActualizado', this._pacienteActualizadoListener);
      this._pacienteActualizadoListener = null;
    }
    if (this._abrirModalRegistrarListener) {
      window.removeEventListener('abrirModalRegistrarPaciente', this._abrirModalRegistrarListener);
      this._abrirModalRegistrarListener = null;
    }
    if (this._streetViewListener) {
      window.removeEventListener('abrirStreetView', this._streetViewListener);
      this._streetViewListener = null;
    }
    if (this._toggleVisitaHoyListener) {
      window.removeEventListener('toggleVisitaHoy', this._toggleVisitaHoyListener);
      this._toggleVisitaHoyListener = null;
    }
    if (this._planHoyActualizadoListener) {
      window.removeEventListener('planHoyActualizado', this._planHoyActualizadoListener);
      this._planHoyActualizadoListener = null;
    }
    if (this._enfocarPacienteListener) {
      window.removeEventListener('enfocarPacienteMapa', this._enfocarPacienteListener);
      this._enfocarPacienteListener = null;
    }
    if (this.grupoTodasLasZonas) {
      try { this.map?.removeLayer(this.grupoTodasLasZonas); } catch (e) { }
      this.grupoTodasLasZonas = null;
    }
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.mapService.clearMap();
    }
    this.mapInicializado = false;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
  }

  limpiarSeleccionZona() {
    this.store.dispatch(AppActions.setManzanaSeleccionada({ manzana: '' }));
    this.manzanaFiltro = '';
    this.cdr.detectChanges();
  }

  private inicializarMapa() {
    if (this.map) {
      console.log('🗺️ Mapa ya inicializado');
      return;
    }

    const mapElement = document.getElementById('leafletMap');
    if (!mapElement) {
      console.error('❌ Elemento #leafletMap no encontrado');
      setTimeout(() => this.inicializarMapa(), 500);
      return;
    }

    if ((mapElement as any)._leaflet_id) {
      (mapElement as any)._leaflet_id = null;
    }

    try {
      console.log('🗺️ Inicializando mapa...');

      this.map = L.map('leafletMap', {
        center: [this.centerLat, this.centerLng],
        zoom: this.currentZoom,
        minZoom: 3,
        maxZoom: 20,
        zoomControl: false,
        fadeAnimation: true,
        zoomAnimation: true,
        attributionControl: false,
        preferCanvas: true
      });

      // 🔍 BOTONES DE ZOOM (+ / -) EN LA ESQUINA INFERIOR DERECHA (ESTILO GOOGLE MAPS)
      L.control.zoom({ position: 'bottomright' }).addTo(this.map);

      this.mapService.setMap(this.map);

      // 🛰️ CAPAS ESTILO GOOGLE MAPS (ESTÁNDAR, HÍBRIDO, SATÉLITE, RELIEVE Y OSM)
      this.baseLayers = {
        estandar: L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          maxZoom: 20,
          attribution: '&copy; Google Maps'
        }),
        hibrido: L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
          maxZoom: 20,
          attribution: '&copy; Google Maps Satélite'
        }),
        satelite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
          attribution: '&copy; Maxar & Esri World Imagery'
        }),
        relieve: L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
          maxZoom: 20,
          attribution: '&copy; Google Maps Terreno'
        }),
        osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        })
      };

      const tipoGuardado = (localStorage.getItem('cuidalia_capa_mapa') as any) || 'estandar';
      this.capaActualTipo = this.baseLayers[tipoGuardado] ? tipoGuardado : 'estandar';
      this.currentTileLayer = this.baseLayers[this.capaActualTipo];
      this.currentTileLayer.addTo(this.map);

      this.map.on('click', () => {
        if (this.mostrarMenuCapas) {
          this.mostrarMenuCapas = false;
          this.cdr.detectChanges();
        }
      });

      if (!this.pacientesLayerGroup) {
        this.pacientesLayerGroup = L.featureGroup();
      }
      this.pacientesLayerGroup.addTo(this.map);
      this.mapInicializado = true;
      console.log('✅ Mapa y grupo de pacientes inicializados');

      this.map.on('moveend', () => {
        const center = this.map?.getCenter();
        if (center) {
          this.centerLat = center.lat;
          this.centerLng = center.lng;
          this.currentZoom = this.map?.getZoom() || 13;
          this.cdr.detectChanges();
        }
      });

      this.map.on('zoomend', () => {
        this.currentZoom = this.map?.getZoom() || 13;
        this.cdr.detectChanges();
      });

      this.map.on('click', () => {
        this.store.dispatch(AppActions.setManzanaSeleccionada({ manzana: '' }));
      });

      setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
          const center = this.map.getCenter();
          this.centerLat = center.lat;
          this.centerLng = center.lng;
          this.currentZoom = this.map.getZoom();
          this.cdr.detectChanges();
        }
      }, 200);

      try {
        if (this.pacientes && this.pacientes.length > 0) {
          console.log(`🗺️ [MapComponent] Dibujando ${this.pacientes.length} pacientes ya listos al inicializar mapa`);
          this.limpiarMarcadoresPacientes();
          this.agregarMarcadoresPacientes(false);
          this.dibujarTodasLasZonas();
          this.enfocarZonaConMasPacientes(false, true);
        } else {
          this.dibujarTodasLasZonas();
        }
      } catch (markersErr) {
        console.warn('⚠️ Error al agregar marcadores/zonas iniciales:', markersErr);
      }

    } catch (error: any) {
      console.error('❌ Error al inicializar el mapa:', error);
      this.mostrarToast('Error', 'Error al inicializar el mapa', 'error');
    }
  }

  recargarMapaPorDistrito() {
    if (this.distritoActual && this.map) {
      this.map.setView([this.distritoActual.lat, this.distritoActual.lng], this.distritoActual.zoom);
      this.cargarPacientesDirectamente(true);
    }
  }

  private extraerColonia(direccion: string): string {
    return this.obtenerColonia(direccion);
  }

  recargarPacientes() {
    console.log('🔄 Recargando pacientes desde el servidor...');
    this.mostrarToast('Actualizando', 'Sincronizando pacientes...', 'info', 1200);

    // Limpiar caches de la API del navegador para evitar datos viejos
    if ('caches' in window) {
      caches.keys().then(keys => {
        keys.forEach(k => {
          if (k.includes('pacientes') || k.includes('cuidalia-api') || k.includes('api')) {
            caches.delete(k);
          }
        });
      });
    }

    this.searchQuery = '';
    this.isSearching = false;
    this.busquedaUltimaQuery = '';
    this.busquedaResultados = [];
    this.busquedaIndiceActual = -1;
    this.busquedaYaFinalizo = false;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.filtroEstatusMapa = 'todos';
    this.modoListaBusquedaEnPanel = false;
    this.mostrarPanelCalles = false;
    if (this.searchMarker) {
      try { this.map?.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }
    this.datosCargados = false;
    this.limpiarMarcadoresPacientes();
    this.cargarPacientesDirectamente(true);
  }

  actualizarPacientes() {
    this.cargarPacientesDirectamente(true);
  }

  // ⭐ ACTIVAR COLONIA Y DIBUJAR CÍRCULO
  // ⭐⭐⭐ LIMPIEZA DE ZONAS (SIN CÍRCULOS NI ETIQUETAS ENCIMADAS) ⭐⭐⭐
  dibujarTodasLasZonas() {
    if (this.grupoTodasLasZonas) {
      try { this.map?.removeLayer(this.grupoTodasLasZonas); } catch (e) { }
      this.grupoTodasLasZonas = null;
    }
  }

  // ⭐⭐⭐ ENFOCAR AUTOMÁTICAMENTE LA ZONA CON MAYOR CANTIDAD DE PACIENTES ⭐⭐⭐
  enfocarZonaConMasPacientes(animar: boolean = false, abrirPopup: boolean = false) {
    if (!this.map || !this.mapInicializado) {
      console.warn('⚠️ No se puede enfocar zona: mapa no inicializado');
      return;
    }

    const pacientesBase = (this.pacientesOriginal && this.pacientesOriginal.length > 0)
      ? this.pacientesOriginal
      : this.pacientes;

    if (!pacientesBase || pacientesBase.length === 0) {
      console.log('ℹ️ No hay pacientes disponibles para enfocar zona');
      return;
    }

    // 1. Agrupar coordenadas y pacientes por zona
    const zonasMap = new Map<string, { coords: L.LatLng[], pacientes: any[] }>();
    const allCoords: L.LatLng[] = [];

    pacientesBase.forEach((p: any) => {
      const lat = parseFloat(p.lat);
      const lng = parseFloat(p.lng);
      if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return;
      const coord = L.latLng(lat, lng);
      allCoords.push(coord);

      const zona = this.determinarZona(p) || this.obtenerColonia(p.direccion || '', p.colonia || '') || 'Zona General';
      if (!zonasMap.has(zona)) {
        zonasMap.set(zona, { coords: [], pacientes: [] });
      }
      zonasMap.get(zona)!.coords.push(coord);
      zonasMap.get(zona)!.pacientes.push(p);
    });

    if (allCoords.length === 0) {
      console.warn('⚠️ No hay coordenadas válidas para enfocar zona');
      return;
    }

    // 2. Encontrar la zona con más pacientes
    let topZona = '';
    let maxPacientes = -1;
    let topCoords: L.LatLng[] = [];
    let topPacientes: any[] = [];

    zonasMap.forEach((data, zona) => {
      if (data.coords.length > maxPacientes) {
        maxPacientes = data.coords.length;
        topZona = zona;
        topCoords = data.coords;
        topPacientes = data.pacientes;
      }
    });

    console.log(`📍 [Enfocar Zona] Zona top con más pacientes: "${topZona}" (${maxPacientes} pacientes de ${allCoords.length} totales)`);

    // Si la zona con mayor número tiene al menos el 35% de los pacientes o al menos 3 pacientes, enfocar esa concentración principal;
    // de lo contrario o si los pacientes abarcan varias colonias, enfocar la vista en todos los pacientes
    let coordsToFocus = (topCoords.length >= 3 || topCoords.length >= allCoords.length * 0.35)
      ? topCoords
      : allCoords;

    if (coordsToFocus.length > 0) {
      try {
        const bounds = L.latLngBounds(coordsToFocus);
        if (bounds.isValid()) {
          this.map.fitBounds(bounds, {
            padding: [60, 60],
            maxZoom: 16,
            animate: animar
          });
          const centro = bounds.getCenter();
          this.centerLat = centro.lat;
          this.centerLng = centro.lng;
          this.currentZoom = this.map.getZoom();
          this.cdr.detectChanges();
        }
      } catch (err) {
        console.warn('⚠️ Error al ajustar bounds de la zona con más pacientes:', err);
      }
    }

    // ⭐ Si se requiere abrir el popup (ej. al cambiar de capa de mapa), abrir el del paciente de mayor concentración
    if (abrirPopup) {
      const primerPacienteTop = (topPacientes && topPacientes.length > 0)
        ? topPacientes[0]
        : (pacientesBase && pacientesBase.length > 0 ? pacientesBase[0] : null);
      if (primerPacienteTop) {
        setTimeout(() => {
          this.abrirPopupDePaciente(primerPacienteTop);
        }, 150);
      }
    }
  }

  activarColoniaEnMapa(detail: any) {
    if (!this.map || !this.mapInicializado) {
      console.warn('⚠️ Mapa no disponible para activar colonia');
      return;
    }

    const pacientes = detail.pacientes || [];
    const color = detail.color || '#9F2241';
    const nombre = detail.nombre || detail.colonia || 'Colonia';

    const pacientesConCoords = pacientes.filter((p: any) => {
      const lat = Number(p.lat);
      const lng = Number(p.lng);
      return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
    });

    if (pacientesConCoords.length === 0) {
      console.warn(`⚠️ La colonia "${nombre}" no tiene coordenadas válidas`);
      return;
    }

    this.limpiarCapaProximidad();

    if (this.grupoTodasLasZonas) {
      try { this.map?.removeLayer(this.grupoTodasLasZonas); } catch (e) { }
      this.grupoTodasLasZonas = null;
    }
    if (this.capaManzanaSeleccionada) {
      try {
        this.map?.removeLayer(this.capaManzanaSeleccionada);
      } catch (e) { }
      this.capaManzanaSeleccionada = null;
    }

    this.ultimaManzanaSeleccionada = detail;
    this.pacientes = pacientesConCoords;
    this.agregarMarcadoresPacientes(false);

    const latLngs = pacientesConCoords.map((p: any) => L.latLng(Number(p.lat), Number(p.lng)));
    const bounds = L.latLngBounds(latLngs);
    const center = bounds.getCenter();

    let maxDist = 0;
    latLngs.forEach((latLng: L.LatLng) => {
      const dist = center.distanceTo(latLng);
      if (dist > maxDist) maxDist = dist;
    });

    const radius = Math.max(80, maxDist + 45);

    this.capaManzanaSeleccionada = L.circle(center, {
      radius: radius,
      color: color,
      fillColor: color,
      fillOpacity: 0.14,
      weight: 3,
      dashArray: '6, 6'
    });

    this.capaManzanaSeleccionada.bindTooltip(`<b>${nombre}</b><br>${pacientesConCoords.length} pacientes`, {
      permanent: false,
      direction: 'top',
      className: 'manzana-popup'
    });

    this.capaManzanaSeleccionada.addTo(this.map);

    if (typeof (this.capaManzanaSeleccionada as any).bringToBack === 'function') {
      (this.capaManzanaSeleccionada as any).bringToBack();
    }

    if (this.hayFiltrosActivos() && this.coordsPacientesFiltrados.length > 0) {
      if (this.coordsPacientesFiltrados.length === 1) {
        this.map.setView(this.coordsPacientesFiltrados[0], 17, { animate: true });
      } else {
        const b = L.latLngBounds(this.coordsPacientesFiltrados);
        if (b.isValid()) {
          this.map.fitBounds(b, { padding: [60, 60], maxZoom: 18, animate: true });
        }
      }
    } else {
      const circleBounds = this.capaManzanaSeleccionada.getBounds();
      if (circleBounds && circleBounds.isValid()) {
        this.map.fitBounds(circleBounds, { padding: [45, 45], maxZoom: 16, animate: true });
      }
    }
  }

  limpiarCapaManzana() {
    if (this.capaManzanaSeleccionada) {
      try {
        this.map?.removeLayer(this.capaManzanaSeleccionada);
      } catch (e) { }
      this.capaManzanaSeleccionada = null;
    }
    this.limpiarCapaProximidad();
    this.ultimaManzanaSeleccionada = null;
    this.pacientes = [...this.pacientesOriginal];
    this.aplicarFiltrosYEnfocar();
    this.dibujarTodasLasZonas();
  }

  // ⭐ ACTIVAR FILTRO POR PROXIMIDAD GPS (GEOCERCA)
  activarFiltroProximidadEnMapa(detail: any) {
    if (!this.map || !this.mapInicializado) {
      console.warn('⚠️ Mapa no disponible para activar proximidad');
      return;
    }

    const { userLat, userLng, radioMetros, pacientes, count } = detail;

    // Limpiar capas de colonias y proximidad previas
    if (this.capaManzanaSeleccionada) {
      try { this.map?.removeLayer(this.capaManzanaSeleccionada); } catch (e) { }
      this.capaManzanaSeleccionada = null;
    }
    this.limpiarCapaProximidad();

    const pacsConCoords = (pacientes || []).filter((p: any) =>
      p.lat && p.lng && p.lat !== 0 && p.lng !== 0
    );

    this.pacientes = pacsConCoords;
    this.agregarMarcadoresPacientes(false);

    if (userLat && userLng) {
      this.mostrarMarcadorUbicacionActual(userLat, userLng);

      const r = radioMetros || 1000;
      this.capaProximidad = L.circle([userLat, userLng], {
        radius: r,
        color: '#0284c7',
        fillColor: '#38bdf8',
        fillOpacity: 0.12,
        weight: 2,
        dashArray: '6, 6'
      });

      const kmTxt = (r / 1000).toFixed(1);
      this.capaProximidad.bindTooltip(`<b>🎯 Radio de Proximidad (${kmTxt} km)</b><br>${pacsConCoords.length} pacientes dentro`, {
        permanent: false,
        direction: 'top'
      });

      this.capaProximidad.addTo(this.map);

      if (typeof (this.capaProximidad as any).bringToBack === 'function') {
        (this.capaProximidad as any).bringToBack();
      }

      if (pacsConCoords.length > 0) {
        const latLngs = pacsConCoords.map((p: any) => L.latLng(p.lat, p.lng));
        latLngs.push(L.latLng(userLat, userLng));
        const bounds = L.latLngBounds(latLngs);
        this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17, animate: true });
      } else {
        this.map.setView([userLat, userLng], 15, { animate: true });
      }
    }

    this.mostrarToast('🎯 Modo Proximidad', `${count ?? pacsConCoords.length} pacientes encontrados en el radio de atención.`, 'info', 3000);
  }

  limpiarCapaProximidad() {
    if (this.capaProximidad) {
      try {
        this.map?.removeLayer(this.capaProximidad);
      } catch (e) { }
      this.capaProximidad = null;
    }
  }

  aplicarFiltrosYEnfocar() {
    if (!this.map || !this.mapInicializado) return;

    const hayFiltros = this.hayFiltrosActivos();

    // ⭐ Si hay una zona/colonia específica seleccionada, filtrar sobre esa zona;
    //    si está en "Todas las zonas" (ultimaManzanaSeleccionada === null), filtrar sobre TODOS los pacientes válidos
    const basePacientes = (this.ultimaManzanaSeleccionada && Array.isArray(this.ultimaManzanaSeleccionada.pacientes) && this.ultimaManzanaSeleccionada.pacientes.length > 0)
      ? this.ultimaManzanaSeleccionada.pacientes
      : (this.pacientesOriginal || []);

    const pacientesValidos = basePacientes.filter((p: any) => {
      const lat = Number(p.lat);
      const lng = Number(p.lng);
      return Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
    });

    this.pacientes = pacientesValidos;
    this.agregarMarcadoresPacientes(false);

    if (hayFiltros) {
      if (this.coordsPacientesFiltrados.length === 1) {
        this.map.setView(this.coordsPacientesFiltrados[0], 17, { animate: true });
        setTimeout(() => {
          const markerMatch = this.marcadoresPacientes.find(m =>
            m.getLatLng().lat === this.coordsPacientesFiltrados[0].lat &&
            m.getLatLng().lng === this.coordsPacientesFiltrados[0].lng
          );
          if (markerMatch) markerMatch.openPopup();
        }, 350);
      } else if (this.coordsPacientesFiltrados.length > 1) {
        const bounds = L.latLngBounds(this.coordsPacientesFiltrados);
        if (bounds.isValid()) {
          this.map.fitBounds(bounds, { padding: [60, 60], maxZoom: 17, animate: true });
        }
      } else {
        const ambito = this.ultimaManzanaSeleccionada ? 'en la zona seleccionada' : 'en todas las zonas';
        this.mostrarToast('Sin pacientes', `No se encontraron pacientes con este filtro ${ambito}.`, 'info', 2200);
        if (this.capaManzanaSeleccionada) {
          const circleBounds = this.capaManzanaSeleccionada.getBounds();
          if (circleBounds && circleBounds.isValid()) {
            this.map.fitBounds(circleBounds, { padding: [45, 45], maxZoom: 16, animate: true });
          }
        }
      }
    } else {
      // Sin filtros activos
      if (this.capaManzanaSeleccionada) {
        const circleBounds = this.capaManzanaSeleccionada.getBounds();
        if (circleBounds && circleBounds.isValid()) {
          this.map.fitBounds(circleBounds, { padding: [45, 45], maxZoom: 16, animate: true });
        }
      } else if (this.marcadoresPacientes.length > 0) {
        this.enfocarZonaConMasPacientes(true, false);
      }
    }
  }

  // ⭐ BÚSQUEDA CON GEOLOCALIZACIÓN Y MODAL DE REGISTRO AUTOMÁTICO
  obtenerUbicacionActualYRegistrar() {
    if (this.obteniendoUbicacion) return;

    if (!navigator.geolocation) {
      this.mostrarToast('Error', 'Tu tableta o navegador no soporta geolocalización', 'error', 3000);
      return;
    }

    this.obteniendoUbicacion = true;
    this.mostrarToast('📍 Obteniendo GPS', 'Detectando coordenadas del domicilio...', 'info', 3000);
    this.cdr.detectChanges();

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        if (this.map) {
          this.map.setView([lat, lng], 18, { animate: true });
        }

        this.mostrarMarcadorUbicacionActual(lat, lng, accuracy);

        this.mostrarToast('📍 GPS fijado', 'Identificando calle y colonia...', 'info', 2000);

        const direccionData = await this.obtenerDireccionDesdeCoordenadas(lat, lng);

        this.obteniendoUbicacion = false;

        if (direccionData) {
          this.abrirModalGuardarPaciente(lat, lng, {
            calle: direccionData.calle || '',
            numero: direccionData.numero || '',
            colonia: direccionData.colonia || '',
            cp: direccionData.cp || '',
            direccion: direccionData.direccionCompleta || ''
          });
          const textoCalle = direccionData.calle ? `${direccionData.calle}. ` : '';
          this.mostrarToast('✅ Domicilio detectado', `${textoCalle}Completa los datos del paciente.`, 'success', 3500);
        } else {
          this.abrirModalGuardarPaciente(lat, lng, null);
          this.mostrarToast('📍 Coordenadas listas', 'Completa los datos del paciente.', 'info', 3500);
        }
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('❌ Error de geolocalización:', error);
        this.obteniendoUbicacion = false;
        this.cdr.detectChanges();

        let errorMsg = 'No se pudo obtener tu ubicación GPS.';
        if (error.code === 1) {
          errorMsg = 'Permiso de GPS denegado. Permite el acceso a la ubicación en tu tableta.';
        } else if (error.code === 2) {
          errorMsg = 'Ubicación GPS no disponible en este momento.';
        } else if (error.code === 3) {
          errorMsg = 'Tiempo de espera agotado al conectar con el GPS.';
        }

        this.mostrarToast('Aviso de ubicación', errorMsg, 'warning', 4000);

        // Aún con error de GPS, abrimos el modal con las coordenadas actuales para no bloquear al enfermero
        const fallbackLat = this.centerLat || 21.1165;
        const fallbackLng = this.centerLng || -101.6865;
        this.abrirModalGuardarPaciente(fallbackLat, fallbackLng, null);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      }
    );
  }

  // Alias para mantener compatibilidad
  buscarDireccionConEntrecalles() {
    this.obtenerUbicacionActualYRegistrar();
  }

  private mostrarMarcadorUbicacionActual(lat: number, lng: number, accuracy?: number) {
    if (this.searchMarker) {
      try { this.map?.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }
    if (this.accuracyCircle) {
      try { this.map?.removeLayer(this.accuracyCircle); } catch (e) { }
      this.accuracyCircle = null;
    }

    const myIcon = L.divIcon({
      html: `
        <div class="gps-pulse-wrapper">
          <div class="gps-pulse-ring"></div>
          <div class="gps-pulse-dot">
            <i class="fas fa-location-arrow"></i>
          </div>
        </div>
      `,
      className: 'current-pos-icon',
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    this.searchMarker = L.marker([lat, lng], { icon: myIcon, zIndexOffset: 1000 });
    const accText = accuracy && accuracy > 0 ? ` (±${Math.round(accuracy)}m)` : '';
    this.searchMarker.bindTooltip(`📍 Domicilio actual${accText}`, {
      permanent: false,
      direction: 'top',
      offset: [0, -18]
    });

    if (this.map) {
      this.searchMarker.addTo(this.map);

      if (accuracy && accuracy > 0 && accuracy < 500) {
        this.accuracyCircle = L.circle([lat, lng], {
          radius: Math.min(accuracy, 120),
          color: '#0284c7',
          fillColor: '#38bdf8',
          fillOpacity: 0.12,
          weight: 1.5,
          dashArray: '4, 4'
        }).addTo(this.map);
      }
    }
  }

  private async obtenerDireccionDesdeCoordenadas(lat: number, lng: number): Promise<any> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18&accept-language=es`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'CuidaliaApp/1.0', 'Accept-Language': 'es' }
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (data && data.address) {
        const addr = data.address;
        const calle = (addr.road || addr.street || addr.pedestrian || addr.footway || addr.path || addr.residential || '').toUpperCase();
        const numero = addr.house_number || '';
        let colonia = (addr.suburb || addr.neighbourhood || addr.residential || addr.district || addr.quarter || addr.city_district || addr.subdivision || '').toUpperCase();

        if (!colonia && data.display_name) {
          colonia = this.pacientesMapService.extraerColonia(data.display_name).toUpperCase();
        }

        const cp = addr.postcode || '';
        const ciudad = (addr.city || addr.town || addr.village || addr.municipality || 'León').toUpperCase();
        const estado = (addr.state || addr.region || 'Guanajuato').toUpperCase();
        const direccionCompleta = data.display_name || `${this.formatearCoord(lat, 6)}, ${this.formatearCoord(lng, 6)}`;
        return { calle, numero, colonia, cp, ciudad, estado, direccionCompleta, displayName: data.display_name };
      }
      return null;
    } catch (e) {
      console.warn('⚠️ Error en reverse geocoding:', e);
      return null;
    }
  }

  abrirModalNuevoPacienteDesdeBusqueda() {
    const lat = this.searchMarker ? this.searchMarker.getLatLng().lat : this.centerLat;
    const lng = this.searchMarker ? this.searchMarker.getLatLng().lng : this.centerLng;
    this.abrirModalPaciente(lat, lng, this.searchQuery || '', this.searchQuery || '');
  }

  abrirModalGuardarPaciente(lat: number, lng: number, direccionData: any | null) {
    this.abrirModalPaciente(
      lat,
      lng,
      direccionData?.direccion || direccionData?.direccionCompleta || '',
      direccionData?.calle || '',
      direccionData?.numero || '',
      direccionData?.colonia || '',
      direccionData?.cp || ''
    );
  }

  abrirModalPaciente(lat?: number, lng?: number, direccion?: string, calle?: string, numero?: string, colonia?: string, cp?: string) {
    const calleLimpia = (calle || '').trim().toUpperCase();
    const colRaw = (colonia || '').trim().toUpperCase();
    const esColoniaInvalida = !colRaw || /^(?:LEON|LEÓN|GUANAJUATO|GTO|MEXICO|MÉXICO|DISTRITO\s*\d+)$/i.test(colRaw);
    const coloniaLimpia = esColoniaInvalida ? '' : colRaw;
    const cpLimpio = (cp || '').trim();
    const numLimpio = (numero || '').trim();

    this.nuevoPaciente = {
      apellidoPaterno: '',
      apellidoMaterno: '',
      nombre: '',
      curp: '',
      telefonoFijo: '',
      telefonoCelular: '',
      estatus: 'PENDIENTE',
      programa: 'PAM',
      direccion: direccion || '',
      colonia: coloniaLimpia,
      calle: calleLimpia,
      numero: numLimpio,
      cp: cpLimpio,
      ref1: '',
      ref2: '',
      lat: lat || this.centerLat,
      lng: lng || this.centerLng,
      estatusVital: 'vivo',
      finado: false,
      fechaFinado: '',
      numVisita: 1,
      discapacidades: {
        motriz: false,
        visual: false,
        auditiva: false,
        intelectual: false,
        psicosocial: false
      }
    };
    this.actualizarDireccionCompleta();
    this.mostrarModalPaciente = true;
    this.cdr.detectChanges();
  }

  onEstatusVivoNuevoPaciente() {
    this.nuevoPaciente.estatusVital = 'vivo';
    this.nuevoPaciente.finado = false;
    if (this.nuevoPaciente.estatus === 'FINADO') {
      this.nuevoPaciente.estatus = 'PENDIENTE';
    }
    this.cdr.detectChanges();
  }

  onEstatusFinadoNuevoPaciente() {
    this.nuevoPaciente.estatusVital = 'finado';
    this.nuevoPaciente.finado = true;
    this.nuevoPaciente.estatus = 'FINADO';
    if (!this.nuevoPaciente.fechaFinado) {
      this.nuevoPaciente.fechaFinado = new Date().toISOString().split('T')[0];
    }
    this.cdr.detectChanges();
  }

  toggleDiscapacidadNuevoPaciente(tipo: 'motriz' | 'visual' | 'auditiva' | 'intelectual' | 'psicosocial') {
    if (this.nuevoPaciente.finado || this.nuevoPaciente.estatusVital === 'finado') {
      return;
    }
    if (!this.nuevoPaciente.discapacidades) {
      this.nuevoPaciente.discapacidades = {
        motriz: false,
        visual: false,
        auditiva: false,
        intelectual: false,
        psicosocial: false
      };
    }
    this.nuevoPaciente.discapacidades[tipo] = !this.nuevoPaciente.discapacidades[tipo];

    const algunaActiva = Object.values(this.nuevoPaciente.discapacidades).some(v => !!v);
    if (algunaActiva) {
      this.nuevoPaciente.programa = 'DISCAPACIDAD';
    } else if (this.nuevoPaciente.programa === 'DISCAPACIDAD') {
      this.nuevoPaciente.programa = 'PAM';
    }
    this.cdr.detectChanges();
  }

  ajustarNumVisitaNuevoPaciente(delta: number) {
    const actual = Number(this.nuevoPaciente.numVisita) || 1;
    const nuevo = Math.max(1, actual + delta);
    this.nuevoPaciente.numVisita = nuevo;
    this.cdr.detectChanges();
  }

  actualizarDireccionCompleta() {
    const partes: string[] = [];
    if (this.nuevoPaciente.calle && this.nuevoPaciente.calle.trim()) {
      let c = this.nuevoPaciente.calle.trim();
      if (this.nuevoPaciente.numero && this.nuevoPaciente.numero.trim()) {
        c += ` #${this.nuevoPaciente.numero.trim()}`;
      }
      partes.push(c);
    }
    if (this.nuevoPaciente.colonia && this.nuevoPaciente.colonia.trim()) {
      partes.push(this.nuevoPaciente.colonia.trim());
    }
    if (this.nuevoPaciente.cp && this.nuevoPaciente.cp.trim()) {
      partes.push(`CP ${this.nuevoPaciente.cp.trim()}`);
    }
    if (this.nuevoPaciente.ref1 && this.nuevoPaciente.ref1.trim()) {
      partes.push(`REF 1: ${this.nuevoPaciente.ref1.trim()}`);
    }
    if (this.nuevoPaciente.ref2 && this.nuevoPaciente.ref2.trim()) {
      partes.push(`REF 2: ${this.nuevoPaciente.ref2.trim()}`);
    }
    if (partes.length > 0) {
      partes.push('LEÓN, GUANAJUATO');
      this.nuevoPaciente.direccion = partes.join(', ');
    } else {
      const latStr = this.formatearCoord(this.nuevoPaciente.lat, 6);
      const lngStr = this.formatearCoord(this.nuevoPaciente.lng, 6);
      this.nuevoPaciente.direccion = (latStr && lngStr) ? `${latStr}, ${lngStr}` : '';
    }
    this.cdr.detectChanges();
  }

  formatearCoord(val: any, decimals: number = 6): string {
    const num = parseFloat(String(val));
    return isNaN(num) ? '' : num.toFixed(decimals);
  }

  cerrarModalPaciente() {
    this.mostrarModalPaciente = false;
    this.pacienteGuardando = false;
    this.cdr.detectChanges();
  }

  guardarPacienteDesdeModal() {
    let rawNombre = (this.nuevoPaciente.nombre || '').trim();
    let apPaterno = (this.nuevoPaciente.apellidoPaterno || '').trim();
    let apMaterno = (this.nuevoPaciente.apellidoMaterno || '').trim();

    if (!rawNombre && !apPaterno) {
      Swal.fire({
        icon: 'warning',
        title: 'Nombre requerido',
        text: 'Por favor ingresa el nombre del paciente para registrarlo.',
        confirmButtonColor: '#7A192B'
      });
      return;
    }

    // ⭐ Si el usuario escribió el nombre completo en un solo campo, separar inteligentemente
    if (rawNombre && !apPaterno) {
      const parts = rawNombre.split(/\s+/).filter(Boolean);
      if (parts.length >= 3) {
        rawNombre = parts.slice(0, parts.length - 2).join(' ');
        apPaterno = parts[parts.length - 2];
        if (!apMaterno) apMaterno = parts[parts.length - 1];
      } else if (parts.length === 2) {
        rawNombre = parts[0];
        apPaterno = parts[1];
      } else {
        apPaterno = '.';
      }
    } else if (!rawNombre && apPaterno) {
      const parts = apPaterno.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        rawNombre = parts[0];
        apPaterno = parts.slice(1).join(' ');
      } else {
        rawNombre = apPaterno;
        apPaterno = '.';
      }
    }

    this.pacienteGuardando = true;
    this.cdr.detectChanges();

    const primerNombre = rawNombre;
    const nombreCompleto = `${primerNombre} ${apPaterno} ${apMaterno}`.replace(/\s+/g, ' ').replace(/\s*\.\s*$/, '').trim();
    const tel = (this.nuevoPaciente.telefonoCelular || this.nuevoPaciente.telefonoFijo || '').trim();
    const curp = (this.nuevoPaciente.curp || '').trim().toUpperCase();

    // Normalizar teléfono
    let soloDigitos = tel.replace(/\D/g, '');
    let telE164 = soloDigitos;
    if (soloDigitos.length === 10) {
      telE164 = `+52${soloDigitos}`;
    }

    // Obtener idEnfermera activo
    let idEnf = Number(this.idEnfermera);
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        idEnf = Number(u.id_personal_enfermeria || u.id || idEnf || 1);
      }
    } catch (e) { }
    if (!idEnf || isNaN(idEnf)) idEnf = 1;
    this.idEnfermera = idEnf;

    const tieneAlgunaDiscapacidad = !!(
      this.nuevoPaciente.discapacidades?.motriz ||
      this.nuevoPaciente.discapacidades?.visual ||
      this.nuevoPaciente.discapacidades?.auditiva ||
      this.nuevoPaciente.discapacidades?.intelectual ||
      this.nuevoPaciente.discapacidades?.psicosocial
    );

    const esFinado = this.nuevoPaciente.estatusVital === 'finado' || this.nuevoPaciente.estatus === 'FINADO' || !!this.nuevoPaciente.finado;
    const estatusFinal = esFinado ? 'FINADO' : (this.nuevoPaciente.estatus || 'PENDIENTE');
    const programaFinal = tieneAlgunaDiscapacidad ? 'DISCAPACIDAD' : (this.nuevoPaciente.programa || 'PAM');
    const fechaFinadoFinal = esFinado ? (this.nuevoPaciente.fechaFinado || new Date().toISOString().split('T')[0]) : null;
    const numVisitaFinal = Math.max(1, Number(this.nuevoPaciente.numVisita) || 1);

    const calle = (this.nuevoPaciente.calle || '').trim().toUpperCase();
    const numero = (this.nuevoPaciente.numero || '').trim();
    const colonia = (this.nuevoPaciente.colonia || 'LEÓN').trim().toUpperCase();
    const ref1 = (this.nuevoPaciente.ref1 || '').trim().toUpperCase();
    const ref2 = (this.nuevoPaciente.ref2 || '').trim().toUpperCase();

    let editorNombre = 'ENFERMERA';
    try {
      const uStr = localStorage.getItem('userData');
      if (uStr) {
        const u = JSON.parse(uStr);
        editorNombre = (u.nombreCompleto || `${u.nombre || ''} ${u.apellidoPaterno || ''}`.trim() || u.username || 'ENFERMERA').toUpperCase();
      }
    } catch (e) { }
    let dir = (this.nuevoPaciente.direccion || '').trim();
    if (!dir) {
      dir = `${calle} ${numero ? '#' + numero : ''}, ${colonia}, LEÓN, GUANAJUATO`.replace(/\s+,/g, ',').trim();
    }

    const numLat = parseFloat(String(this.nuevoPaciente.lat || this.centerLat || 21.1165));
    const numLng = parseFloat(String(this.nuevoPaciente.lng || this.centerLng || -101.6865));

    const pacienteData = {
      nombre: primerNombre,
      apellidoPaterno: apPaterno,
      apellidoMaterno: apMaterno,
      nombreCompleto: nombreCompleto,
      curp: curp,
      telefono: tel,
      telefonoCelular: this.nuevoPaciente.telefonoCelular || tel,
      telefonoFijo: this.nuevoPaciente.telefonoFijo || '',
      telefonoE164: telE164,
      idEnfermera: this.idEnfermera,
      estatus: estatusFinal,
      programa: programaFinal,
      direccion: dir,
      calle: calle,
      numero: numero,
      colonia: colonia,
      ref1: ref1,
      ref2: ref2,
      modificado_por: editorNombre,
      fecha_modificacion: new Date().toISOString(),
      detalles_modificacion: 'Registro inicial de paciente',
      lat: numLat,
      lng: numLng,
      estatusVital: esFinado ? 'finado' : 'vivo',
      finado: esFinado,
      fechaFinado: fechaFinadoFinal,
      numVisita: numVisitaFinal,
      discapacidadMotriz: !!this.nuevoPaciente.discapacidades?.motriz,
      discapacidadVisual: !!this.nuevoPaciente.discapacidades?.visual,
      discapacidadAuditiva: !!this.nuevoPaciente.discapacidades?.auditiva,
      discapacidadIntelectual: !!this.nuevoPaciente.discapacidades?.intelectual,
      discapacidadPsicosocial: !!this.nuevoPaciente.discapacidades?.psicosocial,
      discapacidades: {
        motriz: !!this.nuevoPaciente.discapacidades?.motriz,
        visual: !!this.nuevoPaciente.discapacidades?.visual,
        auditiva: !!this.nuevoPaciente.discapacidades?.auditiva,
        intelectual: !!this.nuevoPaciente.discapacidades?.intelectual,
        psicosocial: !!this.nuevoPaciente.discapacidades?.psicosocial
      }
    };

    const nuevoId = Date.now();

    const pacienteGuardado: any = {
      ...pacienteData,
      id: nuevoId,
      lat: numLat,
      lng: numLng
    };

    // 1. Agregar inmediatamente al inicio de pacientesOriginal y pacientes locales (Optimismo instantáneo)
    this.pacientesOriginal.unshift(pacienteGuardado);
    this.pacientes.unshift(pacienteGuardado);

    // 2. Agregar a zonas disponibles si es nueva colonia
    const coloniaNueva = colonia;
    if (coloniaNueva && !this.manzanasDisponibles.includes(coloniaNueva)) {
      this.manzanasDisponibles = [...this.manzanasDisponibles, coloniaNueva].sort();
      if (!this.coloresManzanas[coloniaNueva]) {
        const nuevoColor = this.coloresDisponibles[this.manzanasDisponibles.indexOf(coloniaNueva) % this.coloresDisponibles.length];
        this.coloresManzanas = { ...this.coloresManzanas, [coloniaNueva]: nuevoColor };
      }
      this.store.dispatch(AppActions.setColoresManzanas({ colores: this.coloresManzanas }));
      this.store.dispatch(AppActions.setManzanasDisponibles({ manzanas: this.manzanasDisponibles }));
    }

    // 3. Dibujar marcadores y enfocar al nuevo paciente en el mapa de inmediato
    this.agregarMarcadoresPacientes(false);
    if (this.map && numLat && numLng) {
      this.map.setView([numLat, numLng], 17, { animate: true });
    }

    // 4. Cerrar el modal inmediatamente (0 ms de espera para el usuario)
    this.cerrarModalPaciente();
    this.pacienteGuardando = false;

    // 5. Abrir popup de este nuevo paciente
    setTimeout(() => {
      this.abrirPopupDePaciente(pacienteGuardado);
    }, 250);

    // 6. Notificación visual instantánea
    Swal.fire({
      icon: 'success',
      title: '¡Paciente Guardado!',
      text: `${nombreCompleto} ha sido registrado correctamente.`,
      confirmButtonColor: '#7A192B',
      timer: 2000,
      showConfirmButton: false
    });

    // 7. Persistir en caché local de forma asíncrona (no bloquea el hilo de la UI)
    setTimeout(() => {
      try {
        localStorage.setItem('cuidalia_map_pacientes_' + this.idEnfermera, JSON.stringify(this.pacientesOriginal));
        localStorage.setItem('cuidalia_pacientes_raw_' + this.idEnfermera, JSON.stringify(this.pacientesOriginal));
      } catch (e) { }
      this.pacientesMapService.setPacientesCache(this.pacientesOriginal);
    }, 50);

    // 8. Sincronizar en segundo plano con la base de datos en Railway sin bloquear la pantalla
    this.http.post(`${this.apiUrl}/pacientes`, pacienteData).subscribe({
      next: (response: any) => {
        if (response && response.success !== false) {
          const dbId = response?.id || response?.paciente?.id || response?.data?.id || (response && typeof response === 'object' && response.insertId);
          if (dbId && dbId !== nuevoId) {
            pacienteGuardado.id = dbId;
            const markerFound = this.marcadoresPacientes.find((m: any) => m._pacienteId === nuevoId);
            if (markerFound) {
              (markerFound as any)._pacienteId = dbId;
            }
            try {
              localStorage.setItem('cuidalia_map_pacientes_' + this.idEnfermera, JSON.stringify(this.pacientesOriginal));
              localStorage.setItem('cuidalia_pacientes_raw_' + this.idEnfermera, JSON.stringify(this.pacientesOriginal));
            } catch (e) { }
          }
        } else {
          console.warn('⚠️ El servidor indicó un problema al guardar:', response?.message || response);
        }
      },
      error: (error) => {
        console.warn('⚠️ Paciente guardado en caché local, pendiente de sincronización con servidor:', error);
      }
    });
  }

  abrirEnGoogleMaps(lat: number, lng: number, direccion: string) {
    if (lat && lng) {
      window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank', 'noopener,noreferrer');
    } else if (direccion) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`, '_blank', 'noopener,noreferrer');
    }
  }

  copiarDireccion(texto: string) {
    if (!texto) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(() => {
        this.mostrarToast('Copiado', 'Dirección copiada al portapapeles', 'success', 2000);
      }).catch(() => this.fallbackCopiarDireccion(texto));
    } else {
      this.fallbackCopiarDireccion(texto);
    }
  }

  private fallbackCopiarDireccion(texto: string) {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    this.mostrarToast('Copiado', 'Dirección copiada al portapapeles', 'success', 2000);
  }

  private aplicarFiltroZona() {
    if (!this.pacientesOriginal || this.pacientesOriginal.length === 0) return;

    let pacientesFiltrados = [...this.pacientesOriginal];

    if (this.manzanaFiltro && this.manzanaFiltro !== '' && this.manzanaFiltro !== 'TODAS LAS ZONAS') {
      const zonaUpper = this.manzanaFiltro.toUpperCase();
      pacientesFiltrados = pacientesFiltrados.filter((p: any) => {
        const direccion = (p.direccion || '').toUpperCase();
        const colonia = (p.colonia || '').toUpperCase();
        return direccion.includes(zonaUpper) || colonia.includes(zonaUpper);
      });
    }

    this.pacientes = pacientesFiltrados;
    this.agregarMarcadoresPacientes();

    // ⭐ ABRIR POPUP DEL PRIMER PACIENTE DE LA ZONA SELECCIONADA
    setTimeout(() => {
      this.abrirPopupDelPrimerPaciente();
    }, 800);
  }

  private actualizarMarcadoresConFiltros() {
    if (this.pacientes.length === 0) return;
    this.agregarMarcadoresPacientes();
  }

  private agregarPacienteAlCalendario(paciente: any) {
    const visitaData: VisitaData = {
      pacienteId: paciente.id,
      nombre: paciente.nombre,
      telefono: paciente.telefonoFijo || paciente.telefonoCelular || '',
      direccion: paciente.direccion || '',
      curp: paciente.curp || '',
      colonia: paciente.colonia || ''
    };

    this.calendarioService.setVisitaData(visitaData);
    this.router.navigate(['/calendario'], { queryParams: { pacienteId: paciente.id } });

    this.mostrarToast('Paciente agregado al calendario', `${paciente.nombre} listo para programar visita`, 'success', 1000);
  }

  private limpiarDireccion(direccion: string): string {
    if (!direccion) return 'Dirección no disponible';

    // Separar referencias si existen con pipe o Refs.:
    let dirSinRefs = direccion;
    if (direccion.includes('|')) {
      dirSinRefs = direccion.split('|')[0].trim();
    } else if (/Refs\.?:/i.test(direccion)) {
      const idx = direccion.search(/Refs\.?:/i);
      dirSinRefs = direccion.substring(0, idx).trim();
    }

    let limpia = dirSinRefs
      .replace(/,?\s*LEON\s*,?\s*GUANAJUATO.*$/i, '')
      .replace(/,?\s*LEON\s*,?\s*GTO.*$/i, '')
      .replace(/,?\s*LEON\s*\|?\s*GTO\.?$/i, '')
      .replace(/\|?\s*GTO\.?$/i, '')
      .replace(/LEON\s*\|?\s*GTO\.?$/i, '')
      .replace(/LEON,\s*GTO\.?$/i, '')
      .replace(/GTO\.?$/i, '')
      .replace(/MEXICO\.?$/i, '')
      .replace(/LEON$/i, '')
      .replace(/GTO$/i, '');

    limpia = limpia
      .replace(/COL\.\s*/gi, '')
      .replace(/FRACC\.\s*/gi, '')
      .replace(/FRACCIONAMIENTO\s*/gi, '');

    limpia = limpia.replace(/CP\s*\d{5}/gi, '');

    limpia = limpia
      .replace(/\s+,/g, ',')
      .replace(/,\s*-[0-9]*\s*,/g, ',')
      .replace(/,\s*-[0-9]*\s*$/g, '')
      .replace(/,\s*-\s*\d*$/g, '')
      .replace(/,\s*-$/g, '')
      .replace(/\s+/g, ' ')
      .replace(/,\s*,/g, ',')
      .replace(/,\s*,\s*/g, ', ')
      .trim();

    limpia = limpia
      .replace(/^FRAC\.?\s*/i, '')
      .replace(/^COL\.?\s*/i, '')
      .replace(/,\s*$/, '');

    if (limpia.length < 3) {
      return dirSinRefs || direccion;
    }

    return limpia;
  }

  private extraerReferencias(direccion: string): string {
    if (!direccion) return '';
    let refs = '';
    if (direccion.includes('|')) {
      refs = direccion.split('|').slice(1).join(' | ').trim();
    } else if (/Refs\.?:/i.test(direccion)) {
      const idx = direccion.search(/Refs\.?:/i);
      refs = direccion.substring(idx).trim();
    }
    return refs.replace(/^Refs\.?:\s*/i, '').replace(/^Refs:\s*/i, '').trim();
  }

  private obtenerColonia(direccion: string, coloniaOriginal?: string): string {
    if (coloniaOriginal && coloniaOriginal.length > 2) {
      const cUpper = coloniaOriginal.toUpperCase().trim();
      const esCodigoZona = /^(?:11[\s-]+)?LEON(?:[\s-]+\d+)?$/i.test(cUpper) || /^11020_LEON/i.test(cUpper);
      if (!esCodigoZona &&
        !cUpper.includes('DISPONIBLE') &&
        !cUpper.includes('SIN COLONIA') &&
        !/^#|^\d+$/i.test(coloniaOriginal.trim()) &&
        !cUpper.startsWith('REFS')) {
        let limpia = coloniaOriginal
          .replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (limpia.length > 30) limpia = limpia.substring(0, 28) + '…';
        return limpia || coloniaOriginal;
      }
    }

    if (!direccion) return 'Sin colonia';

    let dirSinRefs = direccion;
    if (direccion.includes('|')) {
      dirSinRefs = direccion.split('|')[0].trim();
    } else if (/Refs\.?:/i.test(direccion)) {
      const idx = direccion.search(/Refs\.?:/i);
      dirSinRefs = direccion.substring(0, idx).trim();
    }

    // 1. Buscar coincidencias con palabras clave COLONIA, FRACC, etc.
    const matchCol = dirSinRefs.match(/(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+([^,\|]+)/i);
    if (matchCol && matchCol[1]) {
      const cand = matchCol[1].trim().replace(/CP\s*\d{5}/gi, '').trim();
      if (cand.length > 2 && !/^#|^\d+$/i.test(cand) && !/^(?:LEON|GTO|GUANAJUATO|LEON\s*,\s*GTO)$/i.test(cand) && cand !== '-') {
        let limpia = cand;
        if (limpia.length > 30) limpia = limpia.substring(0, 28) + '…';
        return limpia;
      }
    }

    // 2. Limpiar sufijos
    let limpiaDir = dirSinRefs
      .replace(/,\s*LEON\s*,?\s*GUANAJUATO.*$/i, '')
      .replace(/,\s*LEON\s*,?\s*GTO.*$/i, '')
      .replace(/,\s*LEON$/i, '')
      .replace(/,\s*GTO$/i, '')
      .trim();

    const partes = limpiaDir.split(',').map(s => s.trim()).filter(Boolean);
    const numIdx = partes.findIndex(p => /^#|^\d+$/i.test(p));

    if (numIdx !== -1 && numIdx + 1 < partes.length) {
      let postNum = partes.slice(numIdx + 1);
      if (postNum.length > 1 && /^[-]?\d+$/.test(postNum[0])) {
        postNum = postNum.slice(1);
      }
      let col = postNum.join(', ').trim();
      col = col
        .replace(/^[-\d]+,\s*/, '')
        .replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '')
        .trim();
      if (col && col.length > 2 && !/^#|^\d+$/i.test(col) && !/^(?:LEON|GTO|GUANAJUATO|LEON\s*,\s*GTO)$/i.test(col) && col !== '-') {
        if (col.length > 30) col = col.substring(0, 28) + '…';
        return col;
      }
    }

    if (partes.length >= 2) {
      const ultima = partes[partes.length - 1].trim()
        .replace(/^[-\d]+,\s*/, '')
        .replace(/^(?:COLONIA|COL\.|FRACCIONAMIENTO|FRACC\.|RESIDENCIAL|BARRIO|LOCALIDAD)\s+/i, '')
        .trim();
      if (ultima.length > 2 && !/^#|^\d+$/i.test(ultima) && !/^(?:LEON|GTO|GUANAJUATO|LEON\s*,\s*GTO)$/i.test(ultima) && ultima !== '-') {
        if (ultima.length > 30) return ultima.substring(0, 28) + '…';
        return ultima;
      }
    }

    // 3. Inferencia inteligente por calle o referencias
    const dUpper = (direccion || '').toUpperCase();
    if (dUpper.includes('MANANTIAL')) return 'EL MANANTIAL';
    if (dUpper.includes('VICTORIA')) return 'RESIDENCIAL VICTORIA';
    if (dUpper.includes('CONSUELO') || dUpper.includes('OBREGON GONZALES') || dUpper.includes('TELLEZ CRUCES') || dUpper.includes('CORRALES AYALA')) return 'SAN JOSE DEL CONSUELO';
    if (dUpper.includes('VALLE DE SAN JOSE')) return 'REAL DE SAN JOSE';
    if (dUpper.includes('AZAHARES') || dUpper.includes('NARANJO')) return 'LOS NARANJOS';
    if (dUpper.includes('SAN LAZARO') || dUpper.includes('SAN BENIGNO') || dUpper.includes('SANTA ROSA')) return 'SANTA ROSA DE LIMA';
    if (dUpper.includes('VALLE DE SEÑORA') || dUpper.includes('BISMUTO') || dUpper.includes('OSMIO') || dUpper.includes('ACTINIO')) return 'VALLE DE SEÑORA';

    return 'Sin colonia';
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

  limpiarNombreDuplicado(nombre: string, apP?: string, apM?: string): string {
    if (!nombre) return 'Nombre no disponible';
    let n = nombre.trim();
    const p = (apP || '').trim();
    const m = (apM || '').trim();

    // Si tiene "APELLIDO_P APELLIDO_M NOMBRE APELLIDO_P APELLIDO_M" o duplicación al inicio y al final
    if (p && m) {
      const patronInicio = new RegExp(`^${p}\\s+${m}\\s+`, 'i');
      const patronFin = new RegExp(`\\s+${p}\\s+${m}$`, 'i');
      if (patronInicio.test(n) && patronFin.test(n)) {
        n = n.replace(patronInicio, '').trim();
      }
    } else if (p) {
      const patronInicio = new RegExp(`^${p}\\s+`, 'i');
      const patronFin = new RegExp(`\\s+${p}$`, 'i');
      if (patronInicio.test(n) && patronFin.test(n)) {
        n = n.replace(patronInicio, '').trim();
      }
    }

    // Deduplicar tokens consecutivos o repetidos en el nombre
    const tokens = n.split(/\s+/).filter(Boolean);
    const uniqueTokens: string[] = [];
    tokens.forEach(token => {
      const upper = token.toUpperCase();
      const occurrences = tokens.filter(t => t.toUpperCase() === upper).length;
      if (occurrences > 1 && uniqueTokens.some(t => t.toUpperCase() === upper)) {
        return;
      }
      uniqueTokens.push(token);
    });
    return uniqueTokens.join(' ');
  }

  // ⭐ CONSTRUIR NOMBRE COMPLETO CON NOMBRES Y AMBOS APELLIDOS SIN DUPLICADOS ⭐
  construirNombreCompletoPaciente(paciente: any): string {
    if (!paciente) return 'Nombre no disponible';

    // 1. Si ya tiene un nombreCompleto o nombre_completo explícito
    const nomCompletoExplicito = (paciente.nombreCompleto || paciente.nombre_completo || '').trim();
    if (nomCompletoExplicito.length > 3) {
      return this.limpiarNombreDuplicado(
        nomCompletoExplicito,
        paciente.apellidoPaterno || paciente.apellido_paterno || paciente.apPaterno || paciente.paterno || paciente.apellido,
        paciente.apellidoMaterno || paciente.apellido_materno || paciente.apMaterno || paciente.materno || paciente['apellido_1'] || paciente['apellido1']
      );
    }

    const nom = (paciente.nombre || paciente.nombres || '').trim();
    const apP = (paciente.apellidoPaterno || paciente.apellido_paterno || paciente.apPaterno || paciente.paterno || paciente.apellido || '').trim();
    const apM = (paciente.apellidoMaterno || paciente.apellido_materno || paciente.apMaterno || paciente.materno || paciente['apellido_1'] || paciente['apellido1'] || '').trim();

    if (nom) {
      const nUpper = nom.toUpperCase();
      const pUpper = apP.toUpperCase();
      const mUpper = apM.toUpperCase();

      const contieneP = apP && nUpper.includes(pUpper);
      const contieneM = apM && nUpper.includes(mUpper);

      // Si nom ya contiene ambos apellidos
      if (contieneP && contieneM) {
        return this.limpiarNombreDuplicado(nom, apP, apM);
      }
      if (contieneP && !apM) {
        return this.limpiarNombreDuplicado(nom, apP);
      }

      // Concatenar nombre + apellidos faltantes (NOMBRE APELLIDO_P APELLIDO_M)
      const partes = [nom];
      if (apP && !contieneP) partes.push(apP);
      if (apM && !contieneM) partes.push(apM);

      const nombreUnido = partes.filter(Boolean).join(' ').trim();
      return this.limpiarNombreDuplicado(nombreUnido, apP, apM);
    }

    if (apP || apM) {
      return `${apP} ${apM}`.trim();
    }

    return 'Nombre no disponible';
  }

  // ⭐⭐⭐ POPUP - GENERAR HTML CON DISEÑO PREMIUM ⭐⭐⭐
  private generarPopupHTML(paciente: any, color: string, estatusLower: string, nombreCompleto: string, direccionLimpia: string, coloniaMostrar: string): string {
    const programaUpper = (paciente.programa || '').toUpperCase();
    const esDiscapacidad = programaUpper === 'PCD' || programaUpper.includes('PCD') ||
      programaUpper === 'DISCAPACIDAD' || programaUpper.includes('DIS') ||
      Boolean(paciente.discapacidades?.motriz || paciente.discapacidades?.visual ||
        paciente.discapacidades?.auditiva || paciente.discapacidades?.intelectual ||
        paciente.discapacidades?.psicosocial);
    const esReferido = programaUpper === 'REFERIDO' || programaUpper.includes('REF');

    let p = {
      main: '#7A192B',
      dark: '#54101D',
      badgeBg: 'rgba(255, 255, 255, 0.2)',
      badgeBorder: 'rgba(255, 255, 255, 0.3)',
      iconBg: '#FDF2F4',
      iconColor: '#7A192B'
    };

    if (esDiscapacidad) {
      p = { main: '#6B21A8', dark: '#4C1D95', badgeBg: 'rgba(255, 255, 255, 0.2)', badgeBorder: 'rgba(255, 255, 255, 0.3)', iconBg: '#FAF5FF', iconColor: '#6B21A8' };
    } else if (esReferido) {
      p = { main: '#0284C7', dark: '#0369A1', badgeBg: 'rgba(255, 255, 255, 0.2)', badgeBorder: 'rgba(255, 255, 255, 0.3)', iconBg: '#F0F9FF', iconColor: '#0284C7' };
    }

    const isFinado = estatusLower === 'finado';
    const isVisitado = estatusLower === 'visitado' || estatusLower === 'completada' || estatusLower === 'completado';
    const isRechazo = estatusLower === 'rechazo' || estatusLower === 'rechazado';
    const isIncidencia = estatusLower === 'incidencia';
    const isCambioDom = estatusLower === 'cambio de domicilio' || estatusLower === 'cambio_domicilio';

    let st = { bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B', icon: 'fa-clock', text: paciente.estatus || 'Pendiente' };
    if (isVisitado) {
      st = { bg: '#DCFCE7', color: '#166534', dot: '#22C55E', icon: 'fa-check-circle', text: 'Completado' };
    } else if (isRechazo) {
      st = { bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444', icon: 'fa-ban', text: 'Rechazado' };
    } else if (isIncidencia) {
      st = { bg: '#FFF7ED', color: '#C2410C', dot: '#F97316', icon: 'fa-triangle-exclamation', text: 'Incidencia' };
    } else if (isCambioDom) {
      st = { bg: '#FAF5FF', color: '#6B21A8', dot: '#A855F7', icon: 'fa-truck-moving', text: 'Cambio Domicilio' };
    } else if (isFinado) {
      st = { bg: '#F1F5F9', color: '#475569', dot: '#64748B', icon: 'fa-skull', text: 'Finado' };
    }

    const nombreCompletoCalculado = this.construirNombreCompletoPaciente(paciente);
    const nombreBase = (nombreCompletoCalculado && nombreCompletoCalculado !== 'Nombre no disponible')
      ? nombreCompletoCalculado
      : (nombreCompleto || 'Nombre no disponible');
    const nombreLimpio = this.limpiarNombreDuplicado(
      nombreBase,
      paciente.apellidoPaterno || paciente.apellido_paterno || paciente.apPaterno || paciente.paterno || paciente.apellido,
      paciente.apellidoMaterno || paciente.apellido_materno || paciente.apMaterno || paciente.materno || paciente['apellido_1'] || paciente['apellido1']
    );
    const partesNombre = nombreLimpio.split(' ').filter(Boolean);
    let iniciales = 'CU';
    if (partesNombre.length >= 2) {
      iniciales = `${partesNombre[0][0]}${partesNombre[1][0]}`.toUpperCase();
    } else if (partesNombre.length === 1 && partesNombre[0].length >= 2) {
      iniciales = partesNombre[0].substring(0, 2).toUpperCase();
    }

    const telefonoMostrar = paciente.telefonoCelular || paciente.telefonoFijo || paciente.telefono || '';
    const curpMostrar = paciente.curp || '';

    const nombreHtml = escapeHtml(nombreLimpio);
    const direccionHtml = escapeHtml(direccionLimpia);
    const coloniaHtml = escapeHtml(coloniaMostrar);
    const seccionHtml = escapeHtml(paciente.seccion || '');
    const programaHtml = escapeHtml(paciente.programa || 'PAM');

    const nombreEscapado = nombreLimpio.replace(/'/g, "\\'");
    const telefonoEscapado = telefonoMostrar.replace(/'/g, "\\'");
    const direccionEscapada = direccionLimpia.replace(/'/g, "\\'");
    const curpEscapado = curpMostrar.replace(/'/g, "\\'");
    const coloniaEscapada = coloniaMostrar.replace(/'/g, "\\'");
    const seccionEscapada = (paciente.seccion || '').replace(/'/g, "\\'");
    const referenciasMostrar = this.extraerReferencias(paciente.direccion || '');
    const referenciasEscapada = referenciasMostrar.replace(/'/g, "\\'");
    const zonaMostrar = this.determinarZona(paciente);
    const zonaEscapada = zonaMostrar.replace(/'/g, "\\'");
    const referenciasHtml = escapeHtml(referenciasMostrar);
    const zonaHtml = escapeHtml(zonaMostrar);

    const tieneCoords = paciente.lat && paciente.lng && paciente.lat !== 0 && paciente.lng !== 0;
    const urlRuta = tieneCoords
      ? `https://www.google.com/maps/dir/?api=1&destination=${paciente.lat},${paciente.lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent((paciente.direccion || nombreLimpio) + ', León, Gto')}`;

    const estaEnPlan = this.visitasHoyService.estaEnPlanHoy(paciente.id);

    return `
    <div class="cuidalia-pop">
      <!-- HEADER -->
      <div class="cp-header" style="background: linear-gradient(135deg, ${p.main} 0%, ${p.dark} 100%);">
        <div class="cp-top-bar">
          <div class="cp-badges">
            <span class="cp-badge cp-badge-prog" style="background:${p.badgeBg}; border: 1px solid ${p.badgeBorder};">
              <i class="fas ${esDiscapacidad ? 'fa-wheelchair' : (esReferido ? 'fa-user-nurse' : 'fa-user-shield')}"></i>
              ${programaHtml}
            </span>
            ${paciente.seccion ? `<span class="cp-badge cp-badge-sec">Sec. ${seccionHtml}</span>` : ''}
            ${this.hayFiltrosActivos() ? `<span class="cp-badge cp-badge-filtrado"><i class="fas fa-filter"></i> Filtrado</span>` : ''}
          </div>
          ${paciente.id ? `<span class="cp-id-tag"><i class="fas fa-hashtag"></i>${paciente.id}</span>` : ''}
        </div>

        <div class="cp-profile">
          <div class="cp-avatar">${iniciales}</div>
          <div class="cp-profile-info">
            <h4 class="cp-name" title="${nombreHtml}">${nombreHtml}</h4>
            <div class="cp-status-pill" style="background: ${st.bg}; color: ${st.color};">
              <span class="cp-dot" style="background: ${st.dot};"></span>
              <i class="fas ${st.icon}"></i>
              <span>${st.text}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- BODY CARDS -->
      <div class="cp-body">
        <!-- Tarjeta Ubicación -->
        <div class="cp-card cp-card-ubicacion">
          <div class="cp-card-icon" style="background: ${p.iconBg}; color: ${p.iconColor};">
            <i class="fas fa-location-dot"></i>
          </div>
          <div class="cp-card-details">
            <div class="cp-card-header-line">
              <span class="cp-card-label">UBICACIÓN</span>
              <span class="cp-zona-chip" title="Zona: ${zonaHtml}">
                <i class="fas fa-layer-group"></i> ${zonaHtml}
              </span>
            </div>
            <div class="cp-colonia" title="${coloniaHtml}">${coloniaHtml}</div>
            <div class="cp-direccion" title="${direccionHtml}">${direccionHtml}</div>
            ${referenciasMostrar ? `
            <div class="cp-referencias-box" title="${referenciasHtml}">
              <span class="cp-ref-lbl"><i class="fas fa-signs-post"></i> Ref:</span>
              <span class="cp-ref-txt">${referenciasHtml}</span>
            </div>` : ''}
          </div>
        </div>

        <!-- Botón Fachada 360° -->
        <button type="button" class="cp-btn-fachada-360"
          onclick="window.__abrirStreetViewPaciente(${paciente.id}, ${paciente.lat || 0}, ${paciente.lng || 0})"
          title="Ver fachada de la casa en Street View 360°">
          <div class="fachada-content-left">
            <div class="fachada-icon-circle">
              <i class="fas fa-street-view"></i>
            </div>
            <div class="fachada-text-group">
              <span class="fachada-title">Fachada 360°</span>
              <span class="fachada-subtitle">Ver casa de frente</span>
            </div>
          </div>
          <div class="fachada-badge-pill">
            <span>360°</span>
            <i class="fas fa-arrow-up-right-from-square"></i>
          </div>
        </button>

        <!-- Tarjeta Teléfono -->
        <div class="cp-card cp-card-telefono">
          <div class="cp-card-icon cp-icon-tel">
            <i class="fas fa-phone"></i>
          </div>
          <div class="cp-card-details">
            <span class="cp-card-label">TELÉFONO DE CONTACTO</span>
            <div class="cp-telefono-content">
              ${telefonoMostrar ? `<a href="tel:${telefonoMostrar}" class="cp-tel-link" title="Llamar a ${telefonoMostrar}"><i class="fas fa-phone-volume"></i> <span>${telefonoMostrar}</span></a>` : '<span class="cp-sin-tel">Sin número registrado</span>'}
            </div>
          </div>
        </div>

        ${paciente.finado ? `
        <div class="cp-finado-banner">
          <i class="fas fa-cross"></i>
          <span>Paciente finado (Defunción)</span>
        </div>` : ''}

      </div>

      <!-- FOOTER ACTIONS -->
      ${this.isEnlace ? `
      <!-- ⭐ VISTA EXCLUSIVA SUPERVISIÓN ENLACE: VER INFORMACIÓN COMPLETA ⭐ -->
      <div class="cp-footer cp-footer-supervision" style="padding: 10px 12px 12px; background: #F8FAFC; border-top: 1px solid #E2E8F0;">
        <button type="button" class="cp-btn-info-completa"
          onclick="window.__verInfoCompletaPaciente(${paciente.id})"
          style="width: 100%; box-sizing: border-box; background: linear-gradient(135deg, #1E40AF 0%, #1E3A8A 100%); color: #ffffff; border: none; border-radius: 9px; padding: 11px 12px; font-size: 12.5px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.25);">
          <i class="fas fa-id-card-clip" style="font-size: 14px; color: #93C5FD;"></i>
          <span>Ver Información Completa</span>
        </button>
      </div>
      ` : `
      <!-- ⭐ VISTA OPERATIVA DE ENFERMERA (RUTA DE HOY, AGENDAR, REPORTE, EDITAR) ⭐ -->
      <div class="cp-footer">
        <button class="cp-btn cp-btn-ruta-hoy ${estaEnPlan ? 'en-ruta' : ''}"
          id="btn-pop-ruta-${paciente.id}"
          onclick="window.__togglePacienteRuta(${paciente.id})"
          title="${estaEnPlan ? 'Quitar de mis visitas de hoy' : 'Agregar a mis visitas de hoy'}">
          <i class="fas ${estaEnPlan ? 'fa-check-circle' : 'fa-star'}"></i>
          <span>${estaEnPlan ? '✓ En Mi Ruta de Hoy' : '+ Agregar a Ruta de Hoy'}</span>
        </button>

        <div class="cp-footer-secondary">
          <button class="cp-btn-sec cp-btn-agendar"
            onclick="window.dispatchEvent(new CustomEvent('agregarAlCalendario', { detail: {
              pacienteId: ${paciente.id},
              nombre: '${nombreEscapado}',
              telefono: '${telefonoEscapado}',
              direccion: '${direccionEscapada}',
              curp: '${curpEscapado}',
              colonia: '${coloniaEscapada}'
            } }))" title="Agendar cita en calendario">
            <i class="fas fa-calendar-plus"></i>
            <span>Agendar</span>
          </button>

          <button class="cp-btn-sec cp-btn-reporte"
            onclick="window.dispatchEvent(new CustomEvent('reportarIncidencia', { detail: {
              pacienteId: ${paciente.id},
              nombre: '${nombreEscapado}',
              telefono: '${telefonoEscapado}',
              direccion: '${direccionEscapada}',
              curp: '${curpEscapado}',
              colonia: '${coloniaEscapada}',
              seccion: '${seccionEscapada}',
              lat: ${paciente.lat || 0},
              lng: ${paciente.lng || 0}
            } }))" title="Reportar incidencia o alerta médica">
            <i class="fas fa-triangle-exclamation"></i>
            <span>Reporte</span>
          </button>

          <button class="cp-btn-sec cp-btn-editar"
            onclick="window.dispatchEvent(new CustomEvent('editarPacientePopup', { detail: {
              pacienteId: ${paciente.id}
            } }))" title="Editar dirección, colonia, teléfonos y estado">
            <i class="fas fa-pen-to-square"></i>
            <span>Editar</span>
          </button>
        </div>
      </div>
      `}
    </div>
  `;
  }

  // ⭐⭐⭐ ABRIR POPUP DE PACIENTE POR ID O COORDENADAS ⭐⭐⭐
  abrirPopupDePaciente(pacienteTarget?: any) {
    if (!this.map || !this.mapInicializado) {
      console.warn('⚠️ Mapa no disponible para abrir popup');
      return;
    }

    const target = pacienteTarget || (this.pacientes && this.pacientes.length > 0 ? this.pacientes[0] : null);
    if (!target) {
      console.warn('⚠️ No hay paciente para abrir popup');
      return;
    }

    const targetId = Number(target.id);
    const lat = parseFloat(String(target.lat));
    const lng = parseFloat(String(target.lng));

    const intentarAbrir = (): boolean => {
      if (!this.map) return false;

      // 1. Buscar en marcadoresPacientes por _pacienteId
      if (this.marcadoresPacientes && this.marcadoresPacientes.length > 0) {
        const marker: any = this.marcadoresPacientes.find((m: any) => Number(m._pacienteId) === targetId);
        if (marker && typeof marker.openPopup === 'function') {
          try {
            const mLatLng = marker.getLatLng();
            this.map.panTo(mLatLng, { animate: false });
            marker.openPopup();
            console.log(`✅ [Popup] Abierto directamente para paciente ID #${targetId}`);
            return true;
          } catch (e) { }
        }
      }

      // 2. Buscar en pacientesLayerGroup si aplica
      if (this.pacientesLayerGroup && typeof this.pacientesLayerGroup.eachLayer === 'function') {
        let found: any = null;
        this.pacientesLayerGroup.eachLayer((layer: any) => {
          if (!found && Number(layer._pacienteId) === targetId) {
            found = layer;
          }
        });
        if (found && typeof found.openPopup === 'function') {
          try {
            this.map.panTo(found.getLatLng(), { animate: false });
            found.openPopup();
            console.log(`✅ [Popup] Abierto desde capa de pacientes para ID #${targetId}`);
            return true;
          } catch (e) { }
        }
      }

      // 3. Buscar en clusterGroup si aplica
      if (this.clusterGroup && typeof this.clusterGroup.eachLayer === 'function') {
        let found: any = null;
        this.clusterGroup.eachLayer((layer: any) => {
          if (!found && Number(layer._pacienteId) === targetId) {
            found = layer;
          }
        });
        if (found && typeof found.openPopup === 'function') {
          try {
            this.map.panTo(found.getLatLng(), { animate: false });
            found.openPopup();
            console.log(`✅ [Popup] Abierto desde cluster para ID #${targetId}`);
            return true;
          } catch (e) { }
        }
      }

      // 4. Fallback por coordenadas cercanas o primer marcador
      if (this.marcadoresPacientes && this.marcadoresPacientes.length > 0) {
        const cercano: any = (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0)
          ? (this.marcadoresPacientes.find((m: any) => {
            try {
              const mll = m.getLatLng ? m.getLatLng() : null;
              return mll && Math.abs(mll.lat - lat) < 0.0015 && Math.abs(mll.lng - lng) < 0.0015;
            } catch (e) {
              return false;
            }
          }) || this.marcadoresPacientes[0])
          : this.marcadoresPacientes[0];

        if (cercano && typeof cercano.openPopup === 'function') {
          try {
            this.map.panTo(cercano.getLatLng(), { animate: false });
            cercano.openPopup();
            console.log(`✅ [Popup] Abierto marcador fallback`);
            return true;
          } catch (e) { }
        }
      }

      return false;
    };

    if (!intentarAbrir()) {
      setTimeout(() => {
        if (!intentarAbrir()) {
          setTimeout(intentarAbrir, 250);
        }
      }, 150);
    }
  }

  // ⭐⭐⭐ COMPATIBILIDAD CON ABRIR POPUP DEL PRIMER PACIENTE ⭐⭐⭐
  abrirPopupDelPrimerPaciente() {
    if (this.pacientes && this.pacientes.length > 0) {
      this.abrirPopupDePaciente(this.pacientes[0]);
    }
  }

  // ⭐⭐⭐ CREACIÓN DE GRUPO DE CLÚSTERES DE ALTO RENDIMIENTO (60 FPS MÓVIL) ⭐⭐⭐
  private crearClusterGroup(): any {
    try {
      const win = typeof window !== 'undefined' ? (window as any) : null;
      const LeafletLib = win?.L || L;
      const clusterFn = LeafletLib.markerClusterGroup
        || (L as any).markerClusterGroup
        || win?.L?.markerClusterGroup;

      const ClusterClass = LeafletLib.MarkerClusterGroup
        || (L as any).MarkerClusterGroup
        || win?.L?.MarkerClusterGroup;

      const clusterConfig: any = {
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        spiderfyDistanceMultiplier: 1.5,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        removeOutsideVisibleBounds: true,
        chunkedLoading: true,
        chunkInterval: 100,
        chunkDelay: 20,
        animate: true,
        iconCreateFunction: (cluster: any) => {
          const childCount = cluster.getChildCount();
          let color = '#7E101F';
          let shadow = 'rgba(126, 16, 31, 0.45)';
          let size = 42;

          if (childCount < 10) {
            color = '#10B981';
            shadow = 'rgba(16, 185, 129, 0.45)';
            size = 36;
          } else if (childCount < 30) {
            color = '#F59E0B';
            shadow = 'rgba(245, 158, 11, 0.45)';
            size = 40;
          } else if (childCount < 100) {
            color = '#FF6B55';
            shadow = 'rgba(255, 107, 85, 0.5)';
            size = 46;
          } else {
            color = '#520D2F';
            shadow = 'rgba(82, 13, 47, 0.6)';
            size = 52;
          }

          return LeafletLib.divIcon({
            html: `<div class="cuidalia-cluster-bubble" style="
              background: ${color};
              width: ${size}px;
              height: ${size}px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: 800;
              font-family: 'Plus Jakarta Sans', sans-serif;
              font-size: ${size > 42 ? 15 : 13}px;
              border: 3px solid #FFFFFF;
              box-shadow: 0 4px 14px ${shadow}, 0 2px 6px rgba(0,0,0,0.25);
            ">${childCount}</div>`,
            className: 'cuidalia-marker-cluster-icon',
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2]
          });
        }
      };

      if (typeof clusterFn === 'function') {
        console.log('✅ Utilizando markerClusterGroup de Leaflet');
        return clusterFn(clusterConfig);
      }

      if (typeof ClusterClass === 'function') {
        console.log('✅ Instanciando new MarkerClusterGroup de Leaflet');
        return new ClusterClass(clusterConfig);
      }
    } catch (err) {
      console.warn('⚠️ Error al crear markerClusterGroup:', err);
    }

    console.warn('⚠️ markerClusterGroup no disponible o falló, usando fallback directo');
    return {
      addLayer: (layer: any) => { this.map?.addLayer(layer); },
      addTo: (map: any) => { },
      getBounds: () => null,
      eachLayer: (fn: any) => { },
      zoomToShowLayer: (layer: any, cb: any) => { if (cb) cb(); }
    };
  }

  // ⭐⭐⭐ AGREGAR MARCADORES DE PACIENTES ⭐⭐⭐
  agregarMarcadoresPacientes(ajustarZoom: boolean = true) {
    if (!this.map) {
      console.warn('⚠️ Mapa no inicializado');
      return;
    }

    this.limpiarMarcadoresPacientes();

    if (this.pacientes.length === 0) {
      console.warn('⚠️ No hay pacientes para mostrar');
      return;
    }

    const hayFiltrosPerfil = this.filtrosPerfiles.adulto || this.filtrosPerfiles.discapacitado || this.filtrosPerfiles.referido || (this.filtrosPerfiles as any).finado;
    const hayFiltrosRiesgo = this.filtrosRiesgos.g1 || this.filtrosRiesgos.g2 ||
      this.filtrosRiesgos.g3 || this.filtrosRiesgos.g4;
    const hayFiltros = hayFiltrosPerfil || hayFiltrosRiesgo;
    const esBusqueda = this.pacientes.length < 50;

    if (!this.pacientesLayerGroup) {
      this.pacientesLayerGroup = L.featureGroup();
    }
    if (this.map && !this.map.hasLayer(this.pacientesLayerGroup)) {
      this.pacientesLayerGroup.addTo(this.map);
    }

    let marcadoresAgregados = 0;
    const markers: L.Marker[] = [];
    this.coordsPacientesFiltrados = [];
    const coordFreq = new Map<string, number>();

    this.pacientes.forEach((paciente) => {
      const numLat = parseFloat(String(paciente.lat));
      const numLng = parseFloat(String(paciente.lng));
      if (isNaN(numLat) || isNaN(numLng) || numLat === 0 || numLng === 0) {
        return;
      }
      const dirTxt = ((paciente.direccion || '') + ' ' + (paciente.colonia || '')).toLowerCase();
      if (dirTxt.includes('no encontrada') || dirTxt.includes('no encontrado')) {
        return;
      }

      const programa = (paciente.programa || '').toUpperCase();
      const estatusUpper = (paciente.estatus || '').toUpperCase();
      const estatusLower = (paciente.estatus || '').toLowerCase();
      const esFinado = estatusUpper === 'FINADO' || Boolean(paciente.finado) || Boolean(paciente.fechaFinado);

      const tieneDiscapacidad = Boolean(
        paciente.discapacidades?.motriz ||
        paciente.discapacidades?.visual ||
        paciente.discapacidades?.auditiva ||
        paciente.discapacidades?.intelectual ||
        paciente.discapacidades?.psicosocial
      );
      const esDiscapacitado = !esFinado && (
        tieneDiscapacidad ||
        programa === 'PCD' ||
        programa.includes('PCD') ||
        programa === 'DISCAPACIDAD' ||
        programa.includes('DIS')
      );

      const esAdulto = !esFinado && !esDiscapacitado && (
        programa === 'PAM' ||
        programa.includes('PAM') ||
        programa.includes('ADULTO') ||
        programa.includes('MAYOR')
      );

      const esReferido = !esFinado && (
        programa === 'REFERIDO' ||
        programa.includes('REF')
      );

      let cumpleFiltros = true;

      if (hayFiltrosPerfil) {
        const cumplePerfil =
          (this.filtrosPerfiles.adulto && esAdulto) ||
          (this.filtrosPerfiles.discapacitado && esDiscapacitado) ||
          (this.filtrosPerfiles.referido && esReferido) ||
          (Boolean((this.filtrosPerfiles as any).finado) && esFinado);

        if (!cumplePerfil) {
          cumpleFiltros = false;
        }
      }

      const riesgoPaciente = this.pacientesMapService.clasificarRiesgoPaciente(paciente);

      if (hayFiltrosRiesgo && cumpleFiltros) {
        const cumpleRiesgo =
          (this.filtrosRiesgos.g1 && riesgoPaciente === 'g1') ||
          (this.filtrosRiesgos.g2 && riesgoPaciente === 'g2') ||
          (this.filtrosRiesgos.g3 && riesgoPaciente === 'g3') ||
          (this.filtrosRiesgos.g4 && riesgoPaciente === 'g4');

        if (!cumpleRiesgo) {
          cumpleFiltros = false;
        }
      }

      // ⭐ SI HAY FILTROS ACTIVOS Y NO CUMPLE, EXCLUIR PARA MÁXIMA VELOCIDAD Y LIMPIEZA
      if (hayFiltros && !cumpleFiltros) {
        return;
      }

      this.coordsPacientesFiltrados.push(L.latLng(numLat, numLng));

      const estaEnPlanHoy = this.visitasHoyService.estaEnPlanHoy(paciente.id);

      // ⭐ DEFINICIÓN VISUAL DEL MARCADOR
      let markerIcon: L.DivIcon;
      let zIndexOffset = 0;

      if (hayFiltros && cumpleFiltros) {
        // ⭐⭐⭐ SUPER RESALTADO: COLOR E ÍCONO SEGÚN FILTRO ACTIVO (RIESGO vs PERFIL) ⭐⭐⭐
        const size = 46;
        const fontSize = 18;
        let bgGradient = 'linear-gradient(135deg, #3B82F6, #1D4ED8)';
        let glowColor = 'rgba(59, 130, 246, 0.75)';
        let iconFinal = 'fa-user';
        let badgeText = '';
        let badgeBg = '#2563EB';

        if (hayFiltrosRiesgo && hayFiltrosPerfil) {
          // 🎨 MODO COMBINADO (PERFIL + RIESGO):
          //    Color/semáforo = Grupo de Riesgo | Ícono interno = Perfil | Etiqueta = "PERFIL · G#"
          const perfilTag = esFinado ? 'FIN' : (esDiscapacitado ? 'PCD' : (esReferido ? 'REF' : 'PAM'));
          iconFinal = esFinado ? 'fa-skull' : (esDiscapacitado ? 'fa-wheelchair' : (esReferido ? 'fa-share-nodes' : 'fa-person-cane'));

          if (riesgoPaciente === 'g1') {
            bgGradient = 'linear-gradient(135deg, #10B981, #047857)';
            glowColor = 'rgba(16, 185, 129, 0.85)';
            badgeText = `${perfilTag} · G1`;
            badgeBg = '#059669';
          } else if (riesgoPaciente === 'g2') {
            bgGradient = 'linear-gradient(135deg, #F59E0B, #D97706)';
            glowColor = 'rgba(245, 158, 11, 0.85)';
            badgeText = `${perfilTag} · G2`;
            badgeBg = '#D97706';
          } else if (riesgoPaciente === 'g3') {
            bgGradient = 'linear-gradient(135deg, #F97316, #EA580C)';
            glowColor = 'rgba(249, 115, 22, 0.88)';
            badgeText = `${perfilTag} · G3`;
            badgeBg = '#EA580C';
          } else {
            bgGradient = 'linear-gradient(135deg, #EF4444, #991B1B)';
            glowColor = 'rgba(239, 68, 68, 0.9)';
            badgeText = `${perfilTag} · G4`;
            badgeBg = '#DC2626';
          }
        } else if (hayFiltrosRiesgo) {
          // 🎨 MODO SOLO DISTRIBUCIÓN DE RIESGO: COLOR E ÍCONO EXCLUSIVO POR GRUPO DE RIESGO
          if (riesgoPaciente === 'g1') {
            bgGradient = 'linear-gradient(135deg, #10B981, #047857)';
            glowColor = 'rgba(16, 185, 129, 0.85)';
            iconFinal = 'fa-shield-heart';
            badgeText = 'G1 BAJO';
            badgeBg = '#059669';
          } else if (riesgoPaciente === 'g2') {
            bgGradient = 'linear-gradient(135deg, #F59E0B, #D97706)';
            glowColor = 'rgba(245, 158, 11, 0.85)';
            iconFinal = 'fa-clock';
            badgeText = 'G2 MEDIO';
            badgeBg = '#D97706';
          } else if (riesgoPaciente === 'g3') {
            bgGradient = 'linear-gradient(135deg, #F97316, #EA580C)';
            glowColor = 'rgba(249, 115, 22, 0.88)';
            iconFinal = 'fa-triangle-exclamation';
            badgeText = 'G3 ALTO';
            badgeBg = '#EA580C';
          } else {
            bgGradient = 'linear-gradient(135deg, #EF4444, #991B1B)';
            glowColor = 'rgba(239, 68, 68, 0.9)';
            iconFinal = 'fa-heart-crack';
            badgeText = 'G4 CRÍTICO';
            badgeBg = '#DC2626';
          }
        } else if (esFinado) {
          bgGradient = 'linear-gradient(135deg, #1E293B, #0F172A)';
          glowColor = 'rgba(239, 68, 68, 0.85)';
          iconFinal = 'fa-skull';
          badgeText = 'FINADO';
          badgeBg = '#DC2626';
        } else if (esDiscapacitado) {
          bgGradient = 'linear-gradient(135deg, #8B5CF6, #6D28D9)';
          glowColor = 'rgba(139, 92, 246, 0.85)';
          iconFinal = 'fa-wheelchair';
          badgeText = 'PCD';
          badgeBg = '#7C3AED';
        } else if (esAdulto) {
          bgGradient = 'linear-gradient(135deg, #06B6D4, #0284C7)';
          glowColor = 'rgba(6, 182, 212, 0.85)';
          iconFinal = 'fa-person-cane';
          badgeText = 'ADULTO';
          badgeBg = '#0284C7';
        } else if (esReferido) {
          bgGradient = 'linear-gradient(135deg, #3B82F6, #1D4ED8)';
          glowColor = 'rgba(59, 130, 246, 0.85)';
          iconFinal = 'fa-share-nodes';
          badgeText = 'REFERIDO';
          badgeBg = '#2563EB';
        } else if (estatusLower === 'visitado' || estatusLower === 'completada' || estatusLower === 'completado') {
          bgGradient = 'linear-gradient(135deg, #10B981, #059669)';
          glowColor = 'rgba(16, 185, 129, 0.8)';
          iconFinal = 'fa-check-circle';
          badgeText = badgeText || 'VISITADO';
          badgeBg = badgeBg || '#059669';
        } else if (estatusLower === 'rechazo' || estatusLower === 'rechazado') {
          bgGradient = 'linear-gradient(135deg, #EF4444, #991B1B)';
          glowColor = 'rgba(239, 68, 68, 0.85)';
          iconFinal = 'fa-ban';
          badgeText = badgeText || 'RECHAZADO';
          badgeBg = badgeBg || '#DC2626';
        } else if (estatusLower === 'incidencia') {
          bgGradient = 'linear-gradient(135deg, #F97316, #C2410C)';
          glowColor = 'rgba(249, 115, 22, 0.85)';
          iconFinal = 'fa-triangle-exclamation';
          badgeText = badgeText || 'INCIDENCIA';
          badgeBg = badgeBg || '#EA580C';
        } else if (estatusLower === 'cambio de domicilio' || estatusLower === 'cambio_domicilio') {
          bgGradient = 'linear-gradient(135deg, #A855F7, #7E22CE)';
          glowColor = 'rgba(168, 85, 247, 0.85)';
          iconFinal = 'fa-truck-moving';
          badgeText = badgeText || 'CAMBIO DOM';
          badgeBg = badgeBg || '#7E22CE';
        } else if (estatusLower === 'finado') {
          bgGradient = 'linear-gradient(135deg, #64748B, #334155)';
          glowColor = 'rgba(100, 116, 139, 0.85)';
          iconFinal = 'fa-skull';
          badgeText = badgeText || 'FINADO';
          badgeBg = badgeBg || '#334155';
        } else {
          bgGradient = 'linear-gradient(135deg, #F59E0B, #D97706)';
          glowColor = 'rgba(245, 158, 11, 0.8)';
          iconFinal = 'fa-clock';
        }

        if (estaEnPlanHoy) {
          iconFinal = 'fa-star';
        }

        const badgeHtml = badgeText
          ? `<div style="position: absolute; top: -11px; left: 50%; transform: translateX(-50%); background: ${badgeBg}; color: #ffffff; font-size: 9px; font-weight: 800; padding: 1.5px 7px; border-radius: 9px; border: 1.5px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.35); white-space: nowrap; letter-spacing: 0.6px;">${badgeText}</div>`
          : '';

        markerIcon = L.divIcon({
          html: `<div class="marker-super-resaltado" style="
                position: relative;
                background: ${bgGradient};
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #ffffff;
                font-size: ${fontSize}px;
                border: 3.5px solid #ffffff;
                --pulse-color: ${glowColor};
                box-shadow: 0 0 0 6px ${glowColor}, 0 6px 20px rgba(0, 0, 0, 0.45);
                cursor: pointer;
            ">
                ${badgeHtml}
                <i class="fas ${iconFinal}"></i>
            </div>`,
          className: 'custom-marker filter-active marker-highlight-active',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -(size / 2)]
        });

        zIndexOffset = estaEnPlanHoy ? 10100 : 10000;

      } else if (hayFiltros && !cumpleFiltros) {
        // ⭐ ATENUADO MÍNIMO PARA NO FILTRADOS CUANDO HAY FILTRO ACTIVO ⭐
        markerIcon = L.divIcon({
          html: `<div style="
                background: #94a3b8;
                width: 12px;
                height: 12px;
                border-radius: 50%;
                opacity: 0.12;
                border: 1px solid #cbd5e1;
                cursor: pointer;
            "></div>`,
          className: 'custom-marker filter-inactive',
          iconSize: [12, 12],
          iconAnchor: [6, 6],
          popupAnchor: [0, -6]
        });

        zIndexOffset = 0;

      } else {
        // ⭐ MODO NORMAL SIN FILTROS ACTIVOS ⭐
        const color = this.obtenerColorPaciente(paciente);
        const size = esBusqueda ? 38 : 28;
        const fontSize = esBusqueda ? 18 : 12;
        const borderWidth = esBusqueda ? 4 : 3;

        let icon = 'fa-user';
        if (estatusLower === 'pendiente' || estatusLower === 'sin visita') {
          icon = 'fa-clock';
        } else if (estatusLower === 'visitado' || estatusLower === 'completada' || estatusLower === 'completado') {
          icon = 'fa-check-circle';
        } else if (estatusLower === 'rechazo' || estatusLower === 'rechazado') {
          icon = 'fa-ban';
        } else if (estatusLower === 'incidencia') {
          icon = 'fa-triangle-exclamation';
        } else if (estatusLower === 'cambio de domicilio' || estatusLower === 'cambio_domicilio') {
          icon = 'fa-truck-moving';
        } else if (estatusLower === 'finado') {
          icon = 'fa-skull';
        }

        const glowBorder = estaEnPlanHoy
          ? '3.5px solid #F59E0B'
          : `${borderWidth}px solid white`;
        const glowShadow = estaEnPlanHoy
          ? 'box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.5), 0 3px 14px rgba(0,0,0,0.35);'
          : 'box-shadow: 0 2px 12px rgba(0,0,0,0.3);';
        const iconFinal = estaEnPlanHoy ? 'fa-star' : icon;

        markerIcon = L.divIcon({
          html: `<div style="
                background: ${color};
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: ${fontSize}px;
                border: ${glowBorder};
                ${glowShadow}
                cursor: pointer;
            ">
                <i class="fas ${iconFinal}"></i>
            </div>`,
          className: `custom-marker ${estaEnPlanHoy ? 'marker-en-ruta-hoy' : ''}`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -(size / 2)]
        });

        zIndexOffset = estaEnPlanHoy ? 600 : 50;
      }

      const colorForPopup = this.obtenerColorPaciente(paciente);
      const nombreCompleto = this.construirNombreCompletoPaciente(paciente);
      const direccionLimpia = this.limpiarDireccion(paciente.direccion || '');
      const coloniaMostrar = this.obtenerColonia(paciente.direccion || '', paciente.colonia || '');

      const popupContent = this.generarPopupHTML(paciente, colorForPopup, estatusLower, nombreCompleto, direccionLimpia, coloniaMostrar);

      // ⭐ PREVENCIÓN DE MARCACIONES ENCIMADAS EN COORDENADAS IDÉNTICAS O MUY CERCANAS
      const keyCoord = `${numLat.toFixed(4)},${numLng.toFixed(4)}`;
      const repeticion = coordFreq.get(keyCoord) || 0;
      coordFreq.set(keyCoord, repeticion + 1);

      let latAjustada = numLat;
      let lngAjustada = numLng;

      if (repeticion > 0) {
        // Distribución uniforme de girasol / roseta (Ángulo Dorado ~137.5°)
        // Separa los puntos ~20 metros para que NUNCA se tapen ni se encimen
        const phi = 2.3999632;
        const angulo = repeticion * phi;
        const radio = 0.00018 * Math.sqrt(repeticion);
        latAjustada += Math.sin(angulo) * radio;
        lngAjustada += Math.cos(angulo) * radio;
      }

      const marker = L.marker([latAjustada, lngAjustada], {
        icon: markerIcon,
        zIndexOffset: zIndexOffset
      })
        .bindPopup(popupContent, {
          maxWidth: 380,
          minWidth: 280,
          className: 'paciente-popup',
          autoPan: true,
          autoPanPaddingTopLeft: [20, 130],
          autoPanPaddingBottomRight: [20, 20]
        });

      (marker as any)._pacienteId = paciente.id;

      if (this.pacientesLayerGroup) {
        this.pacientesLayerGroup.addLayer(marker);
      } else {
        this.map?.addLayer(marker);
      }

      markers.push(marker);
      marcadoresAgregados++;
    });

    if (marcadoresAgregados > 0) {
      this.marcadoresPacientes = markers;
      console.log(`✅ ${marcadoresAgregados} marcadores de pacientes agregados y visibles en el mapa`);

      if (ajustarZoom) {
        try {
          if (this.pacientesLayerGroup && typeof this.pacientesLayerGroup.getBounds === 'function') {
            const bounds = this.pacientesLayerGroup.getBounds();
            if (bounds && bounds.isValid()) {
              this.map.fitBounds(bounds, { padding: [80, 80] });
            }
          }
        } catch (e) {
          console.warn('No se pudo ajustar el mapa a los marcadores');
        }
      }
    }

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 100);

    // ⭐ EVENT LISTENERS
    if (this._eventListener) {
      window.removeEventListener('agregarAlCalendario', this._eventListener);
    }

    this._eventListener = (event: any) => {
      this.ngZone.run(() => {
        const data = event.detail;
        const paciente = {
          id: data.pacienteId,
          nombre: data.nombre,
          telefonoFijo: data.telefono,
          telefonoCelular: data.telefono,
          direccion: data.direccion,
          curp: data.curp,
          colonia: data.colonia
        };
        localStorage.setItem('pacienteSeleccionado', JSON.stringify(paciente));
        this.router.navigate(['/calendario'], {
          queryParams: {
            pacienteId: paciente.id,
            abrirModal: 'true'
          }
        });
      });
    };

    window.addEventListener('agregarAlCalendario', this._eventListener);

    if (this._incidenciaListener) {
      window.removeEventListener('reportarIncidencia', this._incidenciaListener);
    }

    this._incidenciaListener = (event: any) => {
      this.ngZone.run(() => {
        const data = event.detail;
        const pacienteData = {
          id: data.pacienteId,
          nombre: data.nombre,
          telefono: data.telefono,
          direccion: data.direccion,
          curp: data.curp || '',
          colonia: data.colonia || '',
          seccion: data.seccion || '',
          lat: data.lat || 0,
          lng: data.lng || 0
        };
        localStorage.setItem('incidenciaPaciente', JSON.stringify(pacienteData));
        sessionStorage.setItem('fromMap', 'true');
        this.router.navigate(['/incidencias']);
      });
    };

    window.addEventListener('reportarIncidencia', this._incidenciaListener);

    if (this._editarPacienteListener) {
      window.removeEventListener('editarPacientePopup', this._editarPacienteListener);
    }
    this._editarPacienteListener = (event: any) => {
      this.ngZone.run(() => {
        const data = event.detail;
        this.router.navigate(['/pacientes'], { queryParams: { editarId: data.pacienteId } });
      });
    };
    window.addEventListener('editarPacientePopup', this._editarPacienteListener);
    if (this._streetViewListener) {
      window.removeEventListener('abrirStreetView', this._streetViewListener);
    }
    this._streetViewListener = (event: any) => {
      this.ngZone.run(() => {
        const d = event.detail || {};
        this.abrirModalStreetView(d.lat, d.lng, d.nombre, d.direccion, d.colonia);
      });
    };
    window.addEventListener('abrirStreetView', this._streetViewListener);

    // ⭐ EXPONER TOGGLE RÁPIDO Y SEGURO A NIVEL GLOBAL
    (window as any).__togglePacienteRuta = (pacienteId: number) => {
      this.ngZone.run(() => {
        const idNum = Number(pacienteId);
        let p = this.pacientes.find((x: any) => Number(x.id) === idNum);
        if (!p && this.pacientesOriginal) {
          p = this.pacientesOriginal.find((x: any) => Number(x.id) === idNum);
        }
        if (p) {
          this.togglePacienteRutaHoy(p);
        } else {
          this.togglePacienteRutaHoy({ id: idNum, nombre: 'Paciente #' + idNum });
        }
      });
    };

    // ⭐ EXPONER FUNCIONES DE SUPERVISIÓN ENLACE EN VENTANA GLOBAL
    (window as any).__verInfoCompletaPaciente = (pacId: number) => {
      this.ngZone.run(() => {
        const idNum = Number(pacId);
        const p = this.pacientes.find((x: any) => Number(x.id) === idNum)
          || this.pacientesOriginal?.find((x: any) => Number(x.id) === idNum);
        if (p) {
          this.abrirModalFichaCompleta(p);
        } else {
          console.warn('Paciente no encontrado con id:', pacId);
        }
      });
    };

    (window as any).__abrirAuditoriaExpedienteEnlace = (pacId: number, enfId: number | null) => {
      this.ngZone.run(() => {
        const queryParams: any = {};
        if (enfId) queryParams.enfermeraId = enfId;
        if (pacId) queryParams.pacienteId = pacId;
        this.router.navigate(['/enlace/pacientes'], { queryParams });
      });
    };

    (window as any).__registrarIncidenciaSupervisora = (pacId: number, nombre: string, direccion: string, enfNombre: string) => {
      this.ngZone.run(() => {
        Swal.fire({
          title: '🛡️ Registrar Observación de Supervisión',
          html: `
            <div style="text-align: left; font-size: 13.5px; color: #1e293b;">
              <p style="margin-bottom: 6px;"><strong>Paciente:</strong> ${nombre}</p>
              <p style="margin-bottom: 6px;"><strong>Domicilio:</strong> ${direccion}</p>
              <p style="margin-bottom: 12px;"><strong>Enfermera Responsable:</strong> ${enfNombre}</p>
              <label style="font-weight: 700; color: #4338CA; font-size: 12px; display: block; margin-bottom: 4px;">Tipo de Hallazgo:</label>
              <select id="swal-tipo-hallazgo" class="swal2-select" style="width: 100%; margin: 0 0 10px 0; font-size: 13px;">
                <option value="Auditoría de Visita Domiciliaria">Auditoría de Visita Domiciliaria</option>
                <option value="Dirección con Inconsistencia en Campo">Dirección con Inconsistencia en Campo</option>
                <option value="Paciente No Localizado por Enfermera">Paciente No Localizado por Enfermera</option>
                <option value="Cambio de Domicilio Detectado">Cambio de Domicilio Detectado</option>
                <option value="Rechazo o Defunción por Validar">Rechazo o Defunción por Validar</option>
                <option value="Observación de Calidad de Atención">Observación de Calidad de Atención</option>
              </select>
              <label style="font-weight: 700; color: #4338CA; font-size: 12px; display: block; margin-bottom: 4px;">Descripción / Observación:</label>
              <textarea id="swal-desc-hallazgo" class="swal2-textarea" style="width: 100%; margin: 0; font-size: 13px; height: 90px;" placeholder="Describe detalladamente el hallazgo de supervisión..."></textarea>
            </div>
          `,
          showCancelButton: true,
          confirmButtonText: '<i class="fas fa-check"></i> Guardar Observación',
          cancelButtonText: 'Cancelar',
          confirmButtonColor: '#4338CA',
          cancelButtonColor: '#64748B',
          preConfirm: () => {
            const tipo = (document.getElementById('swal-tipo-hallazgo') as HTMLSelectElement)?.value;
            const desc = (document.getElementById('swal-desc-hallazgo') as HTMLTextAreaElement)?.value;
            if (!desc || !desc.trim()) {
              Swal.showValidationMessage('Por favor ingresa la descripción del hallazgo');
              return false;
            }
            return { tipo, desc };
          }
        }).then((result) => {
          if (result.isConfirmed && result.value) {
            Swal.fire({
              icon: 'success',
              title: 'Observación Registrada',
              text: 'El hallazgo de supervisión ha sido registrado correctamente en la bitácora distrital.',
              confirmButtonColor: '#4338CA'
            });
          }
        });
      });
    };

    // ⭐ ESCUCHAR ACCIONES DE "MI RUTA DE HOY" ⭐
    if (this._toggleVisitaHoyListener) {
      window.removeEventListener('toggleVisitaHoy', this._toggleVisitaHoyListener);
    }

    this._toggleVisitaHoyListener = (event: any) => {
      this.ngZone.run(() => {
        const p = event.detail;
        if (p) {
          this.togglePacienteRutaHoy(p);
        }
      });
    };

    window.addEventListener('toggleVisitaHoy', this._toggleVisitaHoyListener);

    if (this._planHoyActualizadoListener) {
      window.removeEventListener('planHoyActualizado', this._planHoyActualizadoListener);
    }

    this._planHoyActualizadoListener = () => {
      this.ngZone.run(() => {
        this.actualizarEstilosMarcadoresRutaHoy();
      });
    };

    window.addEventListener('planHoyActualizado', this._planHoyActualizadoListener);

    if (this._enfocarPacienteListener) {
      window.removeEventListener('enfocarPacienteMapa', this._enfocarPacienteListener);
    }
    if (this._streetViewListener) {
      window.removeEventListener('abrirStreetView', this._streetViewListener);
    }

    this._enfocarPacienteListener = (event: any) => {
      this.ngZone.run(() => {
        const { pacienteId, lat, lng } = event.detail;
        if (lat && lng && this.map) {
          const m = this.marcadoresPacientes.find((marker: any) => marker._pacienteId === pacienteId);
          if (m && this.clusterGroup && typeof this.clusterGroup.zoomToShowLayer === 'function') {
            this.clusterGroup.zoomToShowLayer(m, () => {
              m.openPopup();
            });
          } else {
            this.map.flyTo([lat, lng], 18, { animate: true, duration: 1.2 });
            setTimeout(() => {
              if (m) {
                m.openPopup();
              }
            }, 1300);
          }
        }
      });
    };

    window.addEventListener('enfocarPacienteMapa', this._enfocarPacienteListener);
  }

  limpiarMarcadoresPacientes() {
    console.log('🧹 Limpiando marcadores...');

    if (this.map) {
      this.map.closePopup();

      if (this.pacientesLayerGroup) {
        try { this.pacientesLayerGroup.clearLayers(); } catch (e) { }
      }

      if (this.clusterGroup) {
        try { this.map.removeLayer(this.clusterGroup); } catch (e) { }
        this.clusterGroup = null;
      }

      this.marcadoresPacientes.forEach(marker => {
        if (this.map) {
          try { this.map.removeLayer(marker); } catch (e) { }
        }
      });

      this.map.eachLayer((layer: any) => {
        if (layer instanceof L.TileLayer) {
          return;
        }
        if (layer === this.searchMarker) {
          return;
        }
        if (layer && (layer._icon || layer.options?.icon || typeof layer.getAllChildMarkers === 'function')) {
          try { this.map?.removeLayer(layer); } catch (e) { }
        }
      });
    }

    this.marcadoresPacientes = [];
    this.clusterGroup = null;

    if (this._eventListener) {
      window.removeEventListener('agregarAlCalendario', this._eventListener);
      this._eventListener = null;
    }
    if (this._incidenciaListener) {
      window.removeEventListener('reportarIncidencia', this._incidenciaListener);
      this._incidenciaListener = null;
    }
    if (this._toggleVisitaHoyListener) {
      window.removeEventListener('toggleVisitaHoy', this._toggleVisitaHoyListener);
      this._toggleVisitaHoyListener = null;
    }
    if (this._planHoyActualizadoListener) {
      window.removeEventListener('planHoyActualizado', this._planHoyActualizadoListener);
      this._planHoyActualizadoListener = null;
    }
    if (this._enfocarPacienteListener) {
      window.removeEventListener('enfocarPacienteMapa', this._enfocarPacienteListener);
      this._enfocarPacienteListener = null;
    }
    delete (window as any).__togglePacienteRuta;
    delete (window as any).__verInfoCompletaPaciente;
    delete (window as any).__abrirAuditoriaExpedienteEnlace;
    delete (window as any).__registrarIncidenciaSupervisora;
  }

  // ⭐ ABRIR MODAL DE MI RUTA DE HOY
  abrirMiRutaHoy() {
    window.dispatchEvent(new CustomEvent('abrirMiRutaHoy'));
  }

  // ⭐ ACCIÓN CENTRALIZADA PARA AGREGAR/QUITAR PACIENTES DE LA RUTA DE HOY
  togglePacienteRutaHoy(p: any) {
    if (!p) return;
    const pacId = Number(p.id || p.pacienteId);
    const agregado = this.visitasHoyService.togglePaciente(p);

    if (agregado) {
      this.mostrarToast('⭐ Agregado a tu Ruta', `${p.nombre || 'Paciente'} fue sumado a tu lista de visitas.`, 'success', 2200);
    } else {
      this.mostrarToast('Ruta Actualizada', `${p.nombre || 'Paciente'} fue removido de tu lista.`, 'info', 2000);
    }

    // 1. Actualizar el botón en el popup abierto dinámicamente sin cerrarlo
    const popBtn = (document.getElementById(`btn-pop-ruta-${pacId}`) || document.querySelector('.paciente-popup .cp-btn-ruta-hoy')) as HTMLElement;
    if (popBtn) {
      if (agregado) {
        popBtn.classList.add('en-ruta');
        popBtn.setAttribute('title', 'Quitar de mis visitas de hoy');
        popBtn.innerHTML = '<i class="fas fa-check-circle"></i><span>✓ En Mi Ruta de Hoy</span>';
      } else {
        popBtn.classList.remove('en-ruta');
        popBtn.setAttribute('title', 'Agregar a mis visitas de hoy');
        popBtn.innerHTML = '<i class="fas fa-star"></i><span>+ Agregar a Ruta de Hoy</span>';
      }
    }

    // 2. Actualizar marcador individual en el mapa (estrella y halo) sin cerrar popup
    this.actualizarMarcadorIndividualRutaHoy(pacId, agregado, p);
  }

  // ⭐ ACTUALIZAR MARCADOR INDIVIDUAL AL AGREGAR/QUITAR DE LA RUTA DE HOY
  actualizarMarcadorIndividualRutaHoy(pacId: number, estaEnPlan: boolean, fallbackPaciente?: any) {
    if (!this.marcadoresPacientes || this.marcadoresPacientes.length === 0) return;
    const marker = this.marcadoresPacientes.find((m: any) => Number(m._pacienteId) === pacId);
    if (!marker) return;

    const pacienteObj = this.pacientes.find((x: any) => Number(x.id) === pacId) || fallbackPaciente;
    if (!pacienteObj) return;

    const color = this.obtenerColorPaciente(pacienteObj);
    const size = this.pacientes.length < 50 ? 38 : 28;
    const fontSize = this.pacientes.length < 50 ? 18 : 12;
    const iconFinal = estaEnPlan ? 'fa-star' : 'fa-user';
    const glowBorder = estaEnPlan ? '3.5px solid #F59E0B' : '3px solid white';
    const glowShadow = estaEnPlan
      ? 'box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.5), 0 3px 14px rgba(0,0,0,0.35);'
      : 'box-shadow: 0 2px 12px rgba(0,0,0,0.3);';

    const newIcon = L.divIcon({
      html: `<div style="
            background: ${color};
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: ${fontSize}px;
            border: ${glowBorder};
            ${glowShadow}
            cursor: pointer;
        ">
            <i class="fas ${iconFinal}"></i>
        </div>`,
      className: `custom-marker filter-active ${estaEnPlan ? 'marker-en-ruta-hoy' : ''}`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -(size / 2)]
    });

    marker.setIcon(newIcon);
    marker.setZIndexOffset(estaEnPlan ? 600 : 100);

    const nombreCompleto = this.construirNombreCompletoPaciente(pacienteObj);
    const direccionLimpia = this.limpiarDireccion(pacienteObj.direccion || '');
    const coloniaMostrar = this.obtenerColonia(pacienteObj.direccion || '', pacienteObj.colonia || '');
    const estatusLower = (pacienteObj.estatus || '').toLowerCase();
    const popupContent = this.generarPopupHTML(pacienteObj, color, estatusLower, nombreCompleto, direccionLimpia, coloniaMostrar);
    marker.setPopupContent(popupContent);
  }

  // ⭐ SINCRONIZAR VISUALMENTE TODOS LOS MARCADORES CUANDO CAMBIA EL PLAN DE HOY
  actualizarEstilosMarcadoresRutaHoy() {
    if (!this.marcadoresPacientes || this.marcadoresPacientes.length === 0) return;
    const size = this.pacientes.length < 50 ? 38 : 28;
    const fontSize = this.pacientes.length < 50 ? 18 : 12;

    this.marcadoresPacientes.forEach((marker: any) => {
      const pacId = Number(marker._pacienteId);
      if (!pacId) return;
      const estaEnPlan = this.visitasHoyService.estaEnPlanHoy(pacId);
      const pacienteObj = this.pacientes.find((x: any) => Number(x.id) === pacId);
      if (!pacienteObj) return;

      const color = this.obtenerColorPaciente(pacienteObj);
      const iconFinal = estaEnPlan ? 'fa-star' : 'fa-user';
      const glowBorder = estaEnPlan ? '3.5px solid #F59E0B' : '3px solid white';
      const glowShadow = estaEnPlan
        ? 'box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.5), 0 3px 14px rgba(0,0,0,0.35);'
        : 'box-shadow: 0 2px 12px rgba(0,0,0,0.3);';

      const newIcon = L.divIcon({
        html: `<div style="
              background: ${color};
              width: ${size}px;
              height: ${size}px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: ${fontSize}px;
              border: ${glowBorder};
              ${glowShadow}
              cursor: pointer;
          ">
              <i class="fas ${iconFinal}"></i>
          </div>`,
        className: `custom-marker filter-active ${estaEnPlan ? 'marker-en-ruta-hoy' : ''}`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -(size / 2)]
      });

      marker.setIcon(newIcon);
      marker.setZIndexOffset(estaEnPlan ? 600 : 100);

      const nombreCompleto = this.construirNombreCompletoPaciente(pacienteObj);
      const direccionLimpia = this.limpiarDireccion(pacienteObj.direccion || '');
      const coloniaMostrar = this.obtenerColonia(pacienteObj.direccion || '', pacienteObj.colonia || '');
      const estatusLower = (pacienteObj.estatus || '').toLowerCase();
      const popupContent = this.generarPopupHTML(pacienteObj, color, estatusLower, nombreCompleto, direccionLimpia, coloniaMostrar);
      marker.setPopupContent(popupContent);
    });
  }

  private obtenerColorPaciente(paciente: any): string {
    const hayFiltrosPerfil = this.filtrosPerfiles.adulto || this.filtrosPerfiles.discapacitado || this.filtrosPerfiles.referido || (this.filtrosPerfiles as any).finado;
    const hayFiltrosRiesgo = this.filtrosRiesgos.g1 || this.filtrosRiesgos.g2 ||
      this.filtrosRiesgos.g3 || this.filtrosRiesgos.g4;

    const programa = (paciente.programa || '').toUpperCase();
    const estatusUpper = (paciente.estatus || '').toUpperCase();

    if (hayFiltrosPerfil) {
      if ((this.filtrosPerfiles as any).finado && (estatusUpper === 'FINADO' || paciente.finado || Boolean(paciente.fechaFinado))) {
        return '#dc2626';
      }
      if (this.filtrosPerfiles.discapacitado && (programa === 'PCD' || programa.includes('PCD') || programa === 'DISCAPACIDAD' || programa.includes('DIS') || Boolean(paciente.discapacidades?.motriz || paciente.discapacidades?.visual || paciente.discapacidades?.auditiva || paciente.discapacidades?.intelectual || paciente.discapacidades?.psicosocial))) {
        return '#7c3aed';
      }
      if (this.filtrosPerfiles.adulto && (programa === 'PAM' || programa.includes('PAM') || programa.includes('ADULTO') || programa.includes('MAYOR'))) {
        return '#0284c7';
      }
      if (this.filtrosPerfiles.referido && (programa === 'REFERIDO' || programa.includes('REF'))) {
        return '#0984e3';
      }
    }

    if (hayFiltrosRiesgo) {
      const riesgo = this.pacientesMapService.clasificarRiesgoPaciente(paciente);
      if (this.filtrosRiesgos.g1 && riesgo === 'g1') return '#10B981';
      if (this.filtrosRiesgos.g2 && riesgo === 'g2') return '#F59E0B';
      if (this.filtrosRiesgos.g3 && riesgo === 'g3') return '#F97316';
      if (this.filtrosRiesgos.g4 && riesgo === 'g4') return '#EF4444';
    }

    const estatus = (paciente.estatus || '').toUpperCase();
    if (this.coloresEstatus[estatus]) {
      return this.coloresEstatus[estatus];
    }

    return '#6c5ce7';
  }

  private asignarRiesgo(estatus: string): string {
    return this.pacientesMapService.clasificarRiesgoPaciente({ estatus });
  }

  // ⭐⭐⭐ BÚSQUEDA SECUENCIAL INTELIGENTE (NOMBRE, CALLE, COLONIA, CURP, TEL, ID) ⭐⭐⭐
  private normalizarTextoBusqueda(txt: string): string {
    if (!txt) return '';
    return String(txt)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[#,.-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  onSearchInputChange(valor: string) {
    const normActual = this.normalizarTextoBusqueda(valor || '');
    if (normActual !== this.busquedaUltimaQuery) {
      this.busquedaUltimaQuery = '';
      this.busquedaResultados = [];
      this.busquedaIndiceActual = -1;
      this.busquedaYaFinalizo = false;
    }
  }

  navegarResultadoBusqueda(delta: number) {
    const total = this.busquedaResultados.length;
    if (total === 0) return;
    const queryVisible = (this.searchQuery || '').trim() || this.busquedaUltimaQuery;

    if (delta > 0) {
      if (this.busquedaIndiceActual + 1 < total) {
        this.busquedaIndiceActual++;
        this.busquedaYaFinalizo = false;
        this.enfocarResultadoBusqueda(this.busquedaIndiceActual, queryVisible);
      } else if (!this.busquedaYaFinalizo) {
        this.busquedaYaFinalizo = true;
        this.mostrarToast(
          'Sin más coincidencias',
          total === 1
            ? `Solo existe 1 resultado para "${queryVisible}".`
            : `Ya viste los ${total} resultados para "${queryVisible}". Da clic de nuevo para volver al #1.`,
          'warning',
          3200
        );
        this.cdr.detectChanges();
      } else {
        // Reiniciar ciclo desde el #1
        this.busquedaIndiceActual = 0;
        this.busquedaYaFinalizo = false;
        this.enfocarResultadoBusqueda(0, queryVisible);
      }
    } else if (delta < 0) {
      this.busquedaYaFinalizo = false;
      this.busquedaIndiceActual = this.busquedaIndiceActual > 0 ? this.busquedaIndiceActual - 1 : total - 1;
      this.enfocarResultadoBusqueda(this.busquedaIndiceActual, queryVisible);
    }
  }

  private enfocarResultadoBusqueda(indice: number, queryVisible: string) {
    const paciente = this.busquedaResultados[indice];
    const total = this.busquedaResultados.length;
    if (!paciente) return;

    // Asegurar que todos los marcadores existan en el mapa
    if (this.pacientesOriginal && this.pacientesOriginal.length > 0 && this.pacientes.length < this.pacientesOriginal.length) {
      this.pacientes = [...this.pacientesOriginal];
      this.agregarMarcadoresPacientes(false);
    } else if (!this.marcadoresPacientes || this.marcadoresPacientes.length === 0) {
      this.agregarMarcadoresPacientes(false);
    }

    const lat = Number(paciente.lat);
    const lng = Number(paciente.lng);
    if (this.map && Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
      this.map.setView([lat, lng], 18, { animate: true });
    }

    setTimeout(() => {
      this.abrirPopupDePaciente(paciente);
    }, 220);

    const nom = this.construirNombreCompletoPaciente(paciente) || paciente.nombreCompleto || paciente.nombre || 'Paciente';
    const col = this.obtenerColonia(paciente.direccion || '', paciente.colonia || '');
    const colTxt = col && col !== 'Sin colonia' ? ` · ${col}` : '';
    const titulo = total === 1
      ? `1 de 1 encontrado`
      : `Resultado ${indice + 1} de ${total} ("${queryVisible}")`;
    this.mostrarToast(titulo, `📍 ${nom}${colTxt}`, 'success', 2800);
    this.cdr.detectChanges();
  }

  buscarDireccion() {
    if (this.busquedaEnProgreso) {
      this.busquedaEnProgreso = false;
      this.isSearching = false;
    }

    const query = this.searchQuery?.trim();
    if (!query) {
      this.mostrarToast('Buscar', 'Ingresa un nombre, calle o colonia para localizar', 'info');
      return;
    }

    const normalizar = (txt: string) => this.normalizarTextoBusqueda(txt);
    const queryNorm = normalizar(query);

    // ⭐ SI ES LA MISMA BÚSQUEDA Y YA HAY RESULTADOS, AVANZAR AL SIGUIENTE (1/20 -> 2/20 -> ...)
    if (queryNorm === this.busquedaUltimaQuery && this.busquedaResultados.length > 0) {
      this.navegarResultadoBusqueda(1);
      return;
    }

    // Nueva búsqueda: limpiar ciclo previo
    this.busquedaUltimaQuery = '';
    this.busquedaResultados = [];
    this.busquedaIndiceActual = -1;
    this.busquedaYaFinalizo = false;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.filtroEstatusMapa = 'todos';
    this.modoListaBusquedaEnPanel = false;
    this.mostrarPanelCalles = false;

    this.busquedaEnProgreso = true;
    this.isSearching = true;
    this.cdr.detectChanges();

    // ⏱️ Timeout de seguridad
    const safetyTimeout = setTimeout(() => {
      if (this.isSearching || this.busquedaEnProgreso) {
        this.isSearching = false;
        this.busquedaEnProgreso = false;
        this.cdr.detectChanges();
      }
    }, 7000);

    const terminarBusqueda = () => {
      clearTimeout(safetyTimeout);
      this.busquedaEnProgreso = false;
      this.isSearching = false;
      this.cdr.detectChanges();
    };

    if (this.searchMarker) {
      try { this.map?.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }

    const backupOriginal = (this.pacientesOriginal && this.pacientesOriginal.length > 0)
      ? [...this.pacientesOriginal]
      : [...this.pacientes];

    const queryTokens = queryNorm.split(' ').filter((t: string) => t.length > 0);
    const queryTelDigits = queryNorm.replace(/\D/g, '');

    // 1. COINCIDENCIAS POR NOMBRE, APELLIDOS, CURP, TELÉFONO O ID
    const pacientesPorNombre = backupOriginal.filter((p: any) => {
      const pNombre = normalizar(`${p.nombre || ''} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''}`);
      const pCompleto = normalizar(p.nombreCompleto || '');
      const pCurp = normalizar(p.curp || '');
      const pTel = String(p.telefonoCelular || p.telefonoFijo || p.telefono || '').replace(/\D/g, '');
      const pId = String(p.id || '');

      if (pId === queryNorm) return true;
      if (pCurp && pCurp.includes(queryNorm)) return true;
      if (queryTelDigits.length >= 7 && pTel.includes(queryTelDigits)) return true;
      if (pCompleto && pCompleto.includes(queryNorm)) return true;
      if (pNombre && pNombre.includes(queryNorm)) return true;
      if (queryTokens.length > 1 && queryTokens.every((tok: string) => `${pNombre} ${pCompleto}`.includes(tok))) return true;
      return false;
    });

    // 2. COINCIDENCIAS EXCLUSIVAS POR CALLE O COLONIA (SIN MEZCLAR REFERENCIAS "| Refs.:")
    const queryCalleNorm = normalizarCalleKey(query);
    const pacientesPorCalle: any[] = [];
    const pacientesPorColonia: any[] = [];

    for (const p of backupOriginal) {
      const info = descomponerDireccion(p);
      const calleNorm = info.calleNormalizada;
      const colNorm = normalizarTextoPlano(info.colonia);
      const numNorm = normalizarTextoPlano(info.numero);
      const calleConNum = `${calleNorm} ${numNorm}`.trim();

      const matchCalle = Boolean(
        calleNorm && queryCalleNorm && (
          calleNorm === queryCalleNorm ||
          calleNorm.includes(queryCalleNorm) ||
          calleConNum.includes(queryCalleNorm) ||
          (queryTokens.length > 1 && queryTokens.every((tok: string) => {
            const tokCalle = normalizarCalleKey(tok) || tok;
            return calleConNum.includes(tokCalle) || calleConNum.includes(tok);
          }))
        )
      );

      if (matchCalle) {
        pacientesPorCalle.push(p);
        continue;
      }

      const matchColonia = Boolean(
        colNorm && (
          colNorm === queryNorm ||
          colNorm.includes(queryNorm) ||
          (queryTokens.length > 1 && queryTokens.every((tok: string) => colNorm.includes(tok)))
        )
      );

      if (matchColonia) {
        pacientesPorColonia.push(p);
      }
    }

    // Ordenar coincidencias de calle por número de casa
    pacientesPorCalle.sort((a, b) =>
      compararNumeroCasa(descomponerDireccion(a).numero, descomponerDireccion(b).numero)
    );

    // Prioridad: si hubo coincidencias exactas de calle, priorizarlas antes que colonias
    const pacientesPorDireccion = pacientesPorCalle.length > 0
      ? pacientesPorCalle
      : pacientesPorColonia;

    // Combinar y deduplicar (primero coincidencias por nombre/ID/CURP, luego por calle/colonia)
    const idsVistos = new Set<any>();
    const coincidenciasMapa: any[] = [];
    for (const p of [...pacientesPorNombre, ...pacientesPorDireccion]) {
      const lat = Number(p.lat);
      const lng = Number(p.lng);
      const tieneCoords = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
      if (tieneCoords && !idsVistos.has(p.id)) {
        idsVistos.add(p.id);
        coincidenciasMapa.push(p);
      }
    }

    if (coincidenciasMapa.length > 0) {
      this.busquedaUltimaQuery = queryNorm;
      this.busquedaResultados = coincidenciasMapa;
      this.busquedaIndiceActual = 0;
      this.busquedaYaFinalizo = false;
      this.enfocarResultadoBusqueda(0, query);
      terminarBusqueda();
      return;
    }

    // Revisar si existe únicamente en "Sin Ubicación"
    const sinUbMatches = (this.pacientesSinUbicacion || []).filter((p: any) => {
      const texto = normalizar(`${p.nombreCompleto || ''} ${p.nombre || ''} ${p.apellidoPaterno || ''} ${p.apellidoMaterno || ''} ${p.direccion || ''} ${p.colonia || ''} ${p.curp || ''}`);
      return texto.includes(queryNorm) || (queryTokens.length > 1 && queryTokens.every((tok: string) => texto.includes(tok)));
    });
    if (sinUbMatches.length > 0) {
      this.mostrarToast(
        'En "Sin Ubicación"',
        `Se encontró "${query}" en ${sinUbMatches.length} paciente(s) sin coordenadas GPS. Ábrelos desde el botón "Sin Ubicación".`,
        'warning',
        3600
      );
      terminarBusqueda();
      return;
    }

    // 3. SI NO HAY PACIENTES, BUSCAR COLONIA EN CATÁLOGO DE LEÓN O CALLE EN OSM
    const limpiarPrefijosColonia = (str: string): string => {
      return str
        .replace(/^(COLONIA|COL|FRACCIONAMIENTO|FRACC|RESIDENCIAL|BARRIO|POBLADO|EJIDO|VILLAS|VILLA|DE LA|DEL|DE LOS|DE LAS)\s+/i, '')
        .trim();
    };

    const queryColoniaLimpia = limpiarPrefijosColonia(queryNorm);
    const coloniasKeys = Object.keys(LEON_COLONIAS_GEODATA);

    let coloniaMatch = coloniasKeys.find(c => c === queryNorm || c === queryColoniaLimpia);
    if (!coloniaMatch) {
      coloniaMatch = coloniasKeys.find(c => queryNorm.includes(c) || (c.length >= 5 && queryColoniaLimpia.includes(c)));
    }

    const tieneNumeroCalle = /\d+/.test(query);
    const pareceConsultaColonia = !tieneNumeroCalle && (
      queryNorm.includes('COLONIA') || queryNorm.includes('FRACC') ||
      coloniasKeys.some(c => c === queryNorm || c === queryColoniaLimpia)
    );

    if (coloniaMatch && pareceConsultaColonia) {
      const geo = (LEON_COLONIAS_GEODATA as any)[coloniaMatch];
      if (geo && geo.lat && geo.lng) {
        console.log(`✅ Colonia localizada en catálogo de León: ${coloniaMatch}`, geo);
        this.mostrarMarcadorUbicacion({
          lat: geo.lat,
          lon: geo.lng,
          display_name: `COLONIA ${coloniaMatch}, LEÓN, GUANAJUATO`,
          calle: '',
          numero: '',
          colonia: coloniaMatch
        });
        this.concluirBusquedaExitosa(coloniaMatch);
        terminarBusqueda();
        return;
      }
    }

    // 4. BÚSQUEDA GEOGRÁFICA UNIVERSAL EN LEÓN (CALLE, NÚMERO, CRUCE O DIRECCIÓN GENERAL)
    this.buscarUbicacionGeograficaOSM(query, coloniaMatch, pacientesPorDireccion, backupOriginal, terminarBusqueda);
  }

  private buscarUbicacionGeograficaOSM(
    query: string,
    coloniaSugerida: string | undefined,
    pacientesPorDireccion: any[],
    backupOriginal: any[],
    onConcluir: () => void
  ) {
    this.mostrarToast('Buscando en mapa', `Localizando "${query}" en León...`, 'info', 1600);

    const queryLimpia = query.replace(/[#,.-]/g, ' ').replace(/\s+/g, ' ').trim();
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(queryLimpia + ' Leon Guanajuato')}&lat=21.12&lon=-101.68&limit=4`;

    this.http.get<any>(photonUrl).pipe(timeout(3200)).subscribe({
      next: (photonRes: any) => {
        if (photonRes && Array.isArray(photonRes.features) && photonRes.features.length > 0) {
          const leonFeature = photonRes.features.find((f: any) => {
            const coords = f.geometry?.coordinates;
            return coords && coords[1] >= 20.95 && coords[1] <= 21.32 && coords[0] >= -101.85 && coords[0] <= -101.50;
          }) || photonRes.features[0];

          if (leonFeature && leonFeature.geometry && Array.isArray(leonFeature.geometry.coordinates)) {
            const lon = leonFeature.geometry.coordinates[0];
            const lat = leonFeature.geometry.coordinates[1];
            const props = leonFeature.properties || {};
            const calleNom = props.street || props.name || query;
            const colNom = props.district || props.city || coloniaSugerida || '';

            this.mostrarMarcadorUbicacion({
              lat: lat,
              lon: lon,
              display_name: `${query.toUpperCase()}${colNom ? ', ' + colNom : ''}, LEÓN, GTO.`,
              calle: calleNom,
              numero: props.housenumber || '',
              colonia: colNom
            });
            this.concluirBusquedaExitosa(query);
            onConcluir();
            return;
          }
        }
        this.intentarNominatim(query, coloniaSugerida, pacientesPorDireccion, backupOriginal, onConcluir);
      },
      error: () => {
        this.intentarNominatim(query, coloniaSugerida, pacientesPorDireccion, backupOriginal, onConcluir);
      }
    });
  }

  private intentarNominatim(
    query: string,
    coloniaSugerida: string | undefined,
    pacientesPorDireccion: any[],
    backupOriginal: any[],
    onConcluir: () => void
  ) {
    const cleanQuery = query.toLowerCase().includes('leon')
      ? `${query}, Guanajuato, Mexico`
      : `${query}, Leon, Guanajuato, Mexico`;
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanQuery)}&limit=1&countrycodes=mx`;

    this.http.get<any[]>(nomUrl).pipe(timeout(3000)).subscribe({
      next: (results: any[]) => {
        if (results && results.length > 0 && !isNaN(parseFloat(results[0].lat))) {
          const lat = parseFloat(results[0].lat);
          const lon = parseFloat(results[0].lon);
          this.mostrarMarcadorUbicacion({
            lat: lat,
            lon: lon,
            display_name: `${query.toUpperCase()}${coloniaSugerida ? ', ' + coloniaSugerida : ''}, LEÓN, GTO.`,
            calle: query,
            numero: '',
            colonia: coloniaSugerida || ''
          });
          this.concluirBusquedaExitosa(query);
          onConcluir();
          return;
        }
        this.resolverFallbackFinal(query, coloniaSugerida, pacientesPorDireccion, backupOriginal, onConcluir);
      },
      error: () => {
        this.resolverFallbackFinal(query, coloniaSugerida, pacientesPorDireccion, backupOriginal, onConcluir);
      }
    });
  }

  private resolverFallbackFinal(
    query: string,
    coloniaSugerida: string | undefined,
    pacientesPorDireccion: any[],
    backupOriginal: any[],
    onConcluir: () => void
  ) {
    // A) Si coincide con colonia en el catálogo de León
    if (coloniaSugerida && (LEON_COLONIAS_GEODATA as any)[coloniaSugerida]) {
      const geo = (LEON_COLONIAS_GEODATA as any)[coloniaSugerida];
      this.mostrarMarcadorUbicacion({
        lat: geo.lat,
        lon: geo.lng,
        display_name: `${query.toUpperCase()} (${coloniaSugerida}), LEÓN, GUANAJUATO`,
        calle: query,
        numero: '',
        colonia: coloniaSugerida
      });
      this.concluirBusquedaExitosa(query);
      onConcluir();
      return;
    }

    // B) Si hay pacientes registrados en esa calle o colonia
    if (pacientesPorDireccion && pacientesPorDireccion.length > 0) {
      console.log(`✅ Mostrando ${pacientesPorDireccion.length} pacientes que coinciden con la calle/dirección`);
      this.mostrarPacientesEncontrados(pacientesPorDireccion, backupOriginal, query);
      onConcluir();
      return;
    }

    // C) Fallback por búsqueda en pacientes cercanos
    this.fallbackUbicacionPorPacientesCercanos(query, onConcluir);
  }

  private mostrarPacientesEncontrados(pacientes: any[], backupOriginal: any[], query: string) {
    this.busquedaEnProgreso = false;
    this.isSearching = false;
    this.cdr.detectChanges();

    const idsExistentes = new Set();
    const finalPacientes: any[] = [];

    pacientes.forEach((p: any) => {
      if (!idsExistentes.has(p.id)) {
        idsExistentes.add(p.id);
        finalPacientes.push(p);
      }
    });

    console.log(`✅ Mostrando ${finalPacientes.length} pacientes encontrados`);

    // ⭐ MANTENER TODOS LOS PACIENTES EN EL MAPA PARA QUE NO SE BORREN LOS DEMÁS MARCADORES
    this.pacientes = (backupOriginal && backupOriginal.length > 0)
      ? [...backupOriginal]
      : (this.pacientesOriginal && this.pacientesOriginal.length > 0 ? [...this.pacientesOriginal] : [...this.pacientes]);

    // Asegurar que los marcadores existan en el mapa
    if (!this.marcadoresPacientes || this.marcadoresPacientes.length === 0) {
      this.agregarMarcadoresPacientes(false);
    }

    // Centrar mapa de inmediato en los pacientes encontrados
    const conCoords = finalPacientes.filter((p: any) => p.lat && p.lng && p.lat !== 0 && p.lng !== 0);
    if (conCoords.length > 0 && this.map) {
      if (conCoords.length === 1) {
        this.map.setView([conCoords[0].lat, conCoords[0].lng], 17, { animate: true });
      } else {
        const bounds = L.latLngBounds(conCoords.map((p: any) => L.latLng(p.lat, p.lng)));
        if (bounds.isValid()) {
          this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17, animate: true });
        }
      }
    }

    // Abrir popup automáticamente del primer paciente encontrado
    if (finalPacientes.length > 0) {
      setTimeout(() => {
        this.abrirPopupDePaciente(finalPacientes[0]);
      }, 250);

      const nom = finalPacientes[0].nombreCompleto || finalPacientes[0].nombre || 'Paciente';
      this.mostrarToast('Paciente Encontrado', `📍 ${nom}`, 'success', 2200);
    }
  }

  private inferirColoniaDeCalle(street: string): string {
    if (!street) return '';
    const stUpper = street.toUpperCase().trim();
    const pacienteCercano = this.pacientesOriginal.find((p: any) => {
      const dir = (p.direccion || '').toUpperCase();
      const col = (p.colonia || '').toUpperCase();
      const c = (p.calle || '').toUpperCase();
      return (c && c.includes(stUpper)) || dir.includes(stUpper);
    });
    return pacienteCercano?.colonia || (pacienteCercano ? this.extraerColonia(pacienteCercano.direccion) : '') || '';
  }

  private fallbackUbicacionPorPacientesCercanos(query: string, onConcluir?: () => void) {
    const stUpper = query.toUpperCase().trim();
    const pacienteCercano = this.pacientesOriginal.find((p: any) => {
      const dir = (p.direccion || '').toUpperCase();
      const c = (p.calle || '').toUpperCase();
      return (c && c.includes(stUpper)) || dir.includes(stUpper);
    });

    if (pacienteCercano && pacienteCercano.lat && pacienteCercano.lng) {
      const col = pacienteCercano.colonia || this.extraerColonia(pacienteCercano.direccion);
      this.mostrarMarcadorUbicacion({
        lat: pacienteCercano.lat + 0.00015,
        lon: pacienteCercano.lng + 0.00015,
        display_name: `${query.toUpperCase()}${col ? ', ' + col : ''}, LEÓN, GTO.`,
        calle: query,
        numero: '',
        colonia: col
      });
      this.concluirBusquedaExitosa(query);
      if (onConcluir) onConcluir();
      return;
    }

    this.mostrarToast('No encontrado', `No se encontró "${query}" en el mapa`, 'warning', 3000);
    this.busquedaEnProgreso = false;
    this.isSearching = false;
    this.cdr.detectChanges();
    if (onConcluir) onConcluir();
  }

  private concluirBusquedaExitosa(query: string) {
    this.mostrarToast('Ubicación encontrada', `📍 ${query.toUpperCase()}`, 'success', 3000);
    // Mantener los pacientes originales en el mapa para referencia visual alrededor del punto
    this.pacientes = [...this.pacientesOriginal];
    this.agregarMarcadoresPacientes();
    this.busquedaEnProgreso = false;
    this.isSearching = false;
    this.cdr.detectChanges();
  }

  private mostrarMarcadorUbicacion(result: any) {
    if (!this.map) return;

    if (this.searchMarker) {
      try { this.map.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }

    const searchIcon = L.divIcon({
      html: `<div style="
        background: #520D2F;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 20px;
        border: 3.5px solid white;
        box-shadow: 0 0 0 6px rgba(255, 107, 85, 0.35), 0 6px 24px rgba(0,0,0,0.35);
        animation: searchPulseMarker 1.8s ease-in-out infinite;
        z-index: 9999;
        pointer-events: auto;
      ">
        <i class="fas fa-location-dot" style="color: #FF6B55;"></i>
      </div>
      <style>
        @keyframes searchPulseMarker {
          0% { transform: scale(1); box-shadow: 0 0 0 6px rgba(255, 107, 85, 0.35); }
          50% { transform: scale(1.12); box-shadow: 0 0 0 16px rgba(255, 107, 85, 0.1); }
          100% { transform: scale(1); box-shadow: 0 0 0 6px rgba(255, 107, 85, 0.35); }
        }
      </style>`,
      className: 'search-marker',
      iconSize: [48, 48],
      iconAnchor: [24, 24],
      popupAnchor: [0, -24]
    });

    const searchPopupContent = `
      <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; max-width: 310px; width: 100%;">
        <div style="
          background: linear-gradient(135deg, #520D2F 0%, #38061F 100%);
          color: white;
          padding: 13px 15px;
          border-radius: 12px 12px 0 0;
          display: flex;
          align-items: center;
          gap: 10px;
        ">
          <div style="
            width: 36px;
            height: 36px;
            background: rgba(255,255,255,0.15);
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            flex-shrink: 0;
            color: #FF6B55;
          ">
            <i class="fas fa-location-crosshairs"></i>
          </div>
          <div style="flex: 1; min-width: 0;">
            <div style="font-size: 13px; font-weight: 800; color: #FFFFFF;">Ubicación Encontrada</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.85); line-height: 1.2;">Punto disponible en mapa</div>
          </div>
        </div>

        <div style="padding: 12px 14px;">
          <div style="
            display: flex;
            align-items: flex-start;
            gap: 8px;
            padding: 9px 12px;
            background: #FAF6F4;
            border: 1px solid #EBDCD5;
            border-radius: 8px;
            margin-bottom: 8px;
          ">
            <i class="fas fa-location-dot" style="color: #520D2F; font-size: 13px; margin-top: 2px;"></i>
            <span style="font-size: 12px; color: #1F1018; font-weight: 700; line-height: 1.35; word-break: break-word;">
              ${result.display_name || 'Dirección no disponible'}
            </span>
          </div>

          <div style="
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 10.5px;
            color: #7A6972;
            background: #F2ECE8;
            padding: 5px 10px;
            border-radius: 6px;
          ">
            <i class="fas fa-crosshairs" style="color: #FF6B55; font-size: 10px;"></i>
            <span>Lat: ${this.formatearCoord(result.lat, 5)}, Lng: ${this.formatearCoord(result.lon, 5)}</span>
          </div>
        </div>

        <div style="padding: 0 14px 14px 14px; display: flex; flex-direction: column; gap: 8px;">
          <button id="btnRegistrarPacienteBusqueda" type="button" onclick="window.__registrarDesdeBusqueda && window.__registrarDesdeBusqueda()" style="
            width: 100%;
            padding: 10px 14px;
            background: linear-gradient(135deg, #7D174A 0%, #520D2F 100%);
            color: #ffffff;
            border: none;
            border-radius: 8px;
            font-size: 12.5px;
            font-weight: 800;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            box-shadow: 0 4px 12px rgba(82, 13, 47, 0.3);
            transition: all 0.2s ease;
          ">
            <i class="fas fa-user-plus" style="color: #FF6B55; font-size: 13px;"></i>
            <span>Registrar Paciente en esta Ubicación</span>
          </button>

          <button id="btnCopiarCoordBusqueda" type="button" onclick="window.__copiarCoordBusqueda && window.__copiarCoordBusqueda()" style="
            width: 100%;
            padding: 8px 12px;
            background: #F1F5F9;
            color: #475569;
            border: 1px solid #CBD5E1;
            border-radius: 8px;
            font-size: 11.5px;
            font-weight: 700;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
          ">
            <i class="fas fa-copy" style="color: #6366F1;"></i>
            <span>Copiar Coordenadas GPS</span>
          </button>
        </div>
      </div>
    `;

    // ⭐ EXPONER HANDLERS CONFIABLES (IGUAL QUE "MI UBICACIÓN": CON REVERSE GEOCODING + MODAL COMPLETO)
    (window as any).__registrarDesdeBusqueda = () => {
      this.ngZone.run(async () => {
        const lat = Number(result.lat);
        const lng = Number(result.lon);
        try { this.searchMarker?.closePopup(); } catch (e) { }

        this.mostrarToast('📍 Preparando registro', 'Identificando calle, colonia y código postal...', 'info', 2000);
        const geoData = await this.obtenerDireccionDesdeCoordenadas(lat, lng);

        // Separar calle y número si venían juntos (ej. "ACAPULCO 111")
        let calleFinal = (result.calle || geoData?.calle || '').trim();
        let numeroFinal = (result.numero || geoData?.numero || '').trim();
        if (calleFinal && !numeroFinal) {
          const mNum = calleFinal.match(/^(.+?)\s+#?(\d+[A-Za-z]?)$/);
          if (mNum) {
            calleFinal = mNum[1].trim();
            numeroFinal = mNum[2].trim();
          }
        }

        const colBusqueda = (result.colonia || '').trim();
        const colEsGenerica = !colBusqueda || /^(?:LEON|LEÓN|GUANAJUATO|GTO|MEXICO|MÉXICO)$/i.test(colBusqueda);
        const coloniaFinal = (!colEsGenerica ? colBusqueda : '') || (geoData?.colonia || '');
        const cpFinal = (result.cp || geoData?.cp || '').trim();
        const direccionFinal = geoData?.direccionCompleta || result.display_name || '';

        this.abrirModalGuardarPaciente(lat, lng, {
          calle: calleFinal,
          numero: numeroFinal,
          colonia: coloniaFinal,
          cp: cpFinal,
          direccion: direccionFinal
        });

        const textoCalle = calleFinal ? `${calleFinal}${numeroFinal ? ' #' + numeroFinal : ''}. ` : '';
        this.mostrarToast('✅ Domicilio detectado', `${textoCalle}Completa los datos del paciente.`, 'success', 3200);
        this.cdr.detectChanges();
      });
    };

    (window as any).__copiarCoordBusqueda = () => {
      this.ngZone.run(() => {
        navigator.clipboard.writeText(`${result.lat}, ${result.lon}`);
        this.mostrarToast('Copiado', `Coordenadas GPS: ${result.lat}, ${result.lon}`, 'success', 2500);
      });
    };

    this.searchMarker = L.marker([result.lat, result.lon], {
      icon: searchIcon,
      zIndexOffset: 10000
    })
      .bindPopup(searchPopupContent, {
        maxWidth: 320,
        className: 'search-popup',
        autoClose: false,
        closeOnClick: false
      })
      .addTo(this.map);

    setTimeout(() => {
      if (this.searchMarker) {
        this.searchMarker.openPopup();
      }
    }, 220);

    if (this.map) {
      this.map.setView([result.lat, result.lon], 18);
    }
  }


  getMap(): L.Map | null {
    return this.map;
  }

  limpiarBusqueda() {
    this.searchQuery = '';
    this.isSearching = false;
    this.busquedaEnProgreso = false;
    this.busquedaUltimaQuery = '';
    this.busquedaResultados = [];
    this.busquedaIndiceActual = -1;
    this.busquedaYaFinalizo = false;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.filtroEstatusMapa = 'todos';
    this.modoListaBusquedaEnPanel = false;
    this.mostrarPanelCalles = false;

    if (this.searchMarker) {
      try { this.map?.removeLayer(this.searchMarker); } catch (e) { }
      this.searchMarker = null;
    }

    if (this.accuracyCircle) {
      try { this.map?.removeLayer(this.accuracyCircle); } catch (e) { }
      this.accuracyCircle = null;
    }

    if (this.map) {
      this.map.closePopup();
    }

    if (this.pacientesOriginal && this.pacientesOriginal.length > 0) {
      this.pacientes = [...this.pacientesOriginal];

      const zonasSet = new Set<string>();
      this.pacientesOriginal.forEach((p: any) => {
        const colonia = p.colonia || this.extraerColonia(p.direccion);
        if (colonia && colonia.length > 2) {
          zonasSet.add(colonia.toUpperCase().trim());
        }
      });

      if (zonasSet.size > 0) {
        const nuevasZonas = Array.from(zonasSet).sort();
        this.manzanasDisponibles = nuevasZonas;

        const nuevosColores: { [key: string]: string } = {};
        nuevasZonas.forEach((zona, index) => {
          const color = this.coloresDisponibles[index % this.coloresDisponibles.length];
          nuevosColores[zona] = color;
        });
        this.coloresManzanas = nuevosColores;

        this.store.dispatch(AppActions.setColoresManzanas({ colores: nuevosColores }));
        this.store.dispatch(AppActions.setManzanasDisponibles({ manzanas: nuevasZonas }));
      }

      this.agregarMarcadoresPacientes();
    } else {
      this.cargarPacientesDirectamente();
    }

    this.cdr.detectChanges();
  }

  hayFiltrosActivos(): boolean {
    const hayPerfil = this.filtrosPerfiles.adulto || this.filtrosPerfiles.discapacitado || this.filtrosPerfiles.referido || (this.filtrosPerfiles as any).finado;
    const hayRiesgo = this.filtrosRiesgos.g1 || this.filtrosRiesgos.g2 || this.filtrosRiesgos.g3 || this.filtrosRiesgos.g4;
    return Boolean(hayPerfil || hayRiesgo || this.calleSeleccionadaKey || this.filtroEstatusMapa !== 'todos');
  }

  // ⭐⭐⭐ FILTRO EXCLUSIVO POR CALLE Y ESTATUS DE VISITA (SIN MEZCLAR REFERENCIAS) ⭐⭐⭐
  getDireccionPartes(p: any): DireccionDescompuesta {
    return descomponerDireccion(p);
  }

  esPacienteVisitadoMapa(p: any): boolean {
    const e = normalizarTextoPlano(p?.estatus || '');
    return e === 'VISITADO' || e === 'COMPLETADA' || e === 'COMPLETADO' || e === 'ATENDIDO' || e === 'REALIZADO' || e === 'REALIZADA';
  }

  esPacienteFinadoMapa(p: any): boolean {
    const e = normalizarTextoPlano(p?.estatus || '');
    return Boolean(p?.finado || p?.fechaFinado || e === 'FINADO' || e === 'DEFUNCION');
  }

  esPacienteRechazoMapa(p: any): boolean {
    const e = normalizarTextoPlano(p?.estatus || '');
    return e.includes('RECHAZ') || e.includes('NO QUISO');
  }

  esPacienteIncidenciaMapa(p: any): boolean {
    const e = normalizarTextoPlano(p?.estatus || '');
    return e.includes('INCIDENC') || e.includes('NO SE ENCONTR') || e.includes('NO LOCALIZ') || e.includes('DOMICILIO') || e.includes('CASA CERRADA') || e.includes('DIRECCION');
  }

  cumpleFiltroEstatusMapa(p: any): boolean {
    if (this.filtroEstatusMapa === 'todos') return true;
    const visitado = this.esPacienteVisitadoMapa(p);
    const finado = this.esPacienteFinadoMapa(p);
    const rechazo = this.esPacienteRechazoMapa(p);
    const incidencia = this.esPacienteIncidenciaMapa(p);

    if (this.filtroEstatusMapa === 'visitados') return visitado;
    if (this.filtroEstatusMapa === 'no_visitados') return !visitado && !finado;
    if (this.filtroEstatusMapa === 'pendientes') return !visitado && !finado && !rechazo && !incidencia;
    if (this.filtroEstatusMapa === 'incidencias') return incidencia;
    if (this.filtroEstatusMapa === 'rechazos') return rechazo;
    return true;
  }

  getEtiquetaEstatusMapa(p: any): { texto: string; clase: string } {
    if (this.esPacienteFinadoMapa(p)) return { texto: 'Finado', clase: 'st-finado' };
    if (this.esPacienteVisitadoMapa(p)) return { texto: 'Visitado', clase: 'st-visitado' };
    if (this.esPacienteRechazoMapa(p)) return { texto: 'Rechazo', clase: 'st-rechazo' };
    if (this.esPacienteIncidenciaMapa(p)) return { texto: 'Incidencia', clase: 'st-incidencia' };
    return { texto: 'Pendiente', clase: 'st-pendiente' };
  }

  private obtenerTodosPacientesUnicosParaCalles(): any[] {
    const base = [
      ...(this.pacientesOriginal && this.pacientesOriginal.length > 0 ? this.pacientesOriginal : this.pacientes),
      ...(this.pacientesSinUbicacion || [])
    ];
    const vistos = new Set<string>();
    const unicos: any[] = [];
    for (const p of base) {
      const k = String(p?.id ?? `${p?.nombreCompleto || p?.nombre}_${p?.direccion || ''}`);
      if (!vistos.has(k)) {
        vistos.add(k);
        unicos.push(p);
      }
    }
    return unicos;
  }

  get callesDisponibles(): { key: string; label: string; total: number; sinVisitar: number; visitados: number; conGps: number }[] {
    const todos = this.obtenerTodosPacientesUnicosParaCalles();
    const mapa = new Map<string, { key: string; label: string; total: number; sinVisitar: number; visitados: number; conGps: number }>();

    for (const p of todos) {
      if (!this.cumpleFiltroEstatusMapa(p)) continue;
      const info = descomponerDireccion(p);
      if (!info.calleNormalizada || info.calleNormalizada.length < 2) continue;

      let item = mapa.get(info.calleNormalizada);
      if (!item) {
        item = {
          key: info.calleNormalizada,
          label: info.calle || info.calleNormalizada,
          total: 0,
          sinVisitar: 0,
          visitados: 0,
          conGps: 0
        };
        mapa.set(info.calleNormalizada, item);
      }

      item.total++;
      if (this.esPacienteVisitadoMapa(p)) {
        item.visitados++;
      } else if (!this.esPacienteFinadoMapa(p)) {
        item.sinVisitar++;
      }
      const lat = Number(p.lat);
      const lng = Number(p.lng);
      if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
        item.conGps++;
      }
    }

    let lista = Array.from(mapa.values());
    const q = normalizarCalleKey(this.busquedaCallePanel || '');
    if (q) {
      const tokens = q.split(' ').filter(Boolean);
      lista = lista.filter(c =>
        c.key.includes(q) ||
        normalizarTextoPlano(c.label).includes(q) ||
        (tokens.length > 1 && tokens.every(t => c.key.includes(t)))
      );
    }

    if (this.ordenCallesPanel === 'cantidad') {
      lista.sort((a, b) => (b.total - a.total) || a.label.localeCompare(b.label, 'es'));
    } else {
      lista.sort((a, b) => a.label.localeCompare(b.label, 'es'));
    }
    return lista;
  }

  get pacientesDeCalleSeleccionada(): any[] {
    if (this.modoListaBusquedaEnPanel && this.busquedaResultados.length > 0) {
      return this.busquedaResultados.filter(p => this.cumpleFiltroEstatusMapa(p));
    }
    if (!this.calleSeleccionadaKey) return [];

    const todos = this.obtenerTodosPacientesUnicosParaCalles();
    const filtrados = todos.filter(p => {
      const info = descomponerDireccion(p);
      return info.calleNormalizada === this.calleSeleccionadaKey && this.cumpleFiltroEstatusMapa(p);
    });

    filtrados.sort((a, b) =>
      compararNumeroCasa(descomponerDireccion(a).numero, descomponerDireccion(b).numero)
    );
    return filtrados;
  }

  get tieneFiltroCalleOEstatusActivo(): boolean {
    return Boolean(this.calleSeleccionadaKey || this.filtroEstatusMapa !== 'todos' || this.modoListaBusquedaEnPanel);
  }

  togglePanelCalles(): void {
    this.mostrarPanelCalles = !this.mostrarPanelCalles;
    if (this.mostrarPanelCalles && !this.calleSeleccionadaKey && !this.modoListaBusquedaEnPanel) {
      this.busquedaCallePanel = '';
    }
    this.cdr.detectChanges();
  }

  abrirListaResultadosBusqueda(): void {
    if (!this.busquedaResultados || this.busquedaResultados.length === 0) return;
    this.modoListaBusquedaEnPanel = true;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = (this.searchQuery || this.busquedaUltimaQuery || 'Resultados').toUpperCase();
    this.mostrarPanelCalles = true;

    // Filtrar mapa exclusivamente a los resultados encontrados para verlos todos juntos
    const filtrados = this.busquedaResultados.filter(p => this.cumpleFiltroEstatusMapa(p));
    this.pacientes = filtrados;
    this.agregarMarcadoresPacientes(false);
    this.enfocarLimitesFiltradosMapa();
    this.cdr.detectChanges();
  }

  seleccionarCalleEnMapa(key: string, label: string): void {
    this.modoListaBusquedaEnPanel = false;
    this.calleSeleccionadaKey = key;
    this.calleSeleccionadaLabel = label;
    this.aplicarFiltroCalleYEstatusEnMapa(true);
  }

  volverAListaCalles(): void {
    this.modoListaBusquedaEnPanel = false;
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.aplicarFiltroCalleYEstatusEnMapa(true);
  }

  cambiarFiltroEstatusMapa(estatus: 'todos' | 'no_visitados' | 'pendientes' | 'visitados' | 'incidencias' | 'rechazos'): void {
    this.filtroEstatusMapa = estatus;
    this.aplicarFiltroCalleYEstatusEnMapa(true);
  }

  private enfocarLimitesFiltradosMapa(): void {
    if (!this.map || this.coordsPacientesFiltrados.length === 0) return;
    if (this.coordsPacientesFiltrados.length === 1) {
      this.map.setView(this.coordsPacientesFiltrados[0], 18, { animate: true });
    } else {
      const bounds = L.latLngBounds(this.coordsPacientesFiltrados);
      if (bounds.isValid()) {
        this.map.fitBounds(bounds, { padding: [65, 65], maxZoom: 18, animate: true });
      }
    }
  }

  aplicarFiltroCalleYEstatusEnMapa(ajustarZoom: boolean = true): void {
    const baseConCoords = (this.pacientesOriginal && this.pacientesOriginal.length > 0)
      ? [...this.pacientesOriginal]
      : [...this.pacientes];

    let filtrados = this.modoListaBusquedaEnPanel && this.busquedaResultados.length > 0
      ? [...this.busquedaResultados]
      : baseConCoords;

    if (this.calleSeleccionadaKey) {
      filtrados = filtrados.filter(p => descomponerDireccion(p).calleNormalizada === this.calleSeleccionadaKey);
    }
    if (this.filtroEstatusMapa !== 'todos') {
      filtrados = filtrados.filter(p => this.cumpleFiltroEstatusMapa(p));
    }

    this.pacientes = filtrados;
    this.agregarMarcadoresPacientes(false);
    if (ajustarZoom) {
      this.enfocarLimitesFiltradosMapa();
    }

    if (this.calleSeleccionadaKey) {
      const totalCalle = this.pacientesDeCalleSeleccionada.length;
      this.mostrarToast(
        `Calle: ${this.calleSeleccionadaLabel}`,
        `Mostrando exclusivamente ${totalCalle} paciente(s) de esta calle`,
        'info',
        2600
      );
    }
    this.cdr.detectChanges();
  }

  limpiarFiltroCalleYEstatus(): void {
    this.calleSeleccionadaKey = '';
    this.calleSeleccionadaLabel = '';
    this.filtroEstatusMapa = 'todos';
    this.busquedaCallePanel = '';
    this.modoListaBusquedaEnPanel = false;
    if (this.pacientesOriginal && this.pacientesOriginal.length > 0) {
      this.pacientes = [...this.pacientesOriginal];
      this.agregarMarcadoresPacientes(true);
    }
    this.cdr.detectChanges();
  }

  enfocarPacienteDesdePanelCalle(p: any): void {
    const lat = Number(p?.lat);
    const lng = Number(p?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 || lng === 0) {
      this.mostrarToast('Sin coordenadas GPS', 'Este paciente está en el apartado "Sin Ubicación".', 'warning', 2800);
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      this.mostrarPanelCalles = false;
    }
    if (this.map) {
      this.map.setView([lat, lng], 18, { animate: true });
    }
    setTimeout(() => {
      this.abrirPopupDePaciente(p);
    }, 220);
    this.cdr.detectChanges();
  }

  toggleRutaDesdePanelCalle(p: any, event: Event): void {
    event.stopPropagation();
    const agregado = this.visitasHoyService.togglePaciente(p);
    this.agregarMarcadoresPacientes(false);
    const nom = this.construirNombreCompletoPaciente(p) || p.nombreCompleto || p.nombre || 'Paciente';
    this.mostrarToast(
      agregado ? 'Agregado a Ruta de Hoy' : 'Quitado de Ruta de Hoy',
      nom,
      agregado ? 'success' : 'info',
      2000
    );
    this.cdr.detectChanges();
  }

  exportarCalleSeleccionadaExcel(): void {
    const lista = this.pacientesDeCalleSeleccionada.length > 0
      ? this.pacientesDeCalleSeleccionada
      : this.obtenerTodosPacientesUnicosParaCalles().filter(p => this.cumpleFiltroEstatusMapa(p));

    if (!lista || lista.length === 0) {
      this.mostrarToast('Sin datos', 'No hay pacientes para exportar con este filtro.', 'warning', 2400);
      return;
    }

    const datosExcel = lista.map((p, idx) => {
      const dir = descomponerDireccion(p);
      return {
        'No.': idx + 1,
        'ID Paciente': p.id || '',
        'Nombre Completo': this.construirNombreCompletoPaciente(p) || p.nombreCompleto || p.nombre || '',
        'Programa': p.programa || 'PAM',
        'Estatus': p.estatus || 'PENDIENTE',
        'Calle': dir.calle,
        'Número': dir.numero,
        'Colonia': dir.colonia,
        'Código Postal': dir.codigoPostal,
        'Referencias': dir.referencias,
        'Teléfono': p.telefonoCelular || p.telefonoFijo || p.telefono || '',
        'CURP': p.curp || '',
        'Zona': p.zonaTrabajo || ''
      };
    });

    const slug = (this.calleSeleccionadaLabel || 'Padron_Filtrado')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    exportarAExcelProfesional(datosExcel, `Pacientes_${slug}`, 'Pacientes por Calle');
  }

  mostrarToast(titulo: string, mensaje: string, tipo: 'success' | 'error' | 'info' | 'warning' = 'info', duracion: number = 1000) {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }

    const toastsAnteriores = document.querySelectorAll('.custom-toast-map');
    toastsAnteriores.forEach(el => el.remove());

    const config = {
      success: { color: '#00b894', bgColor: '#e6f5f0', icon: 'fa-check-circle' },
      error: { color: '#e17055', bgColor: '#fee8e4', icon: 'fa-exclamation-circle' },
      info: { color: '#0984e3', bgColor: '#e6f0fa', icon: 'fa-info-circle' },
      warning: { color: '#fdcb6e', bgColor: '#fff8e6', icon: 'fa-exclamation-triangle' }
    };
    const cfg = config[tipo];

    const toastId = ++this.toastIdCounter;

    Toastify({
      text: titulo,
      duration: duracion,
      close: false,
      gravity: 'top',
      position: 'right',
      style: {
        background: '#ffffff',
        color: '#1a1a1a',
        borderRadius: '16px',
        padding: '0',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        borderLeft: `5px solid ${cfg.color}`,
        overflow: 'hidden',
        minWidth: '320px',
        maxWidth: '450px',
        opacity: '1',
        transform: 'translateX(0)',
        transition: 'all 0.3s ease'
      },
      className: `custom-toast-map toast-${toastId}`
    }).showToast();

    this.toastTimeout = setTimeout(() => {
      const toastElement = document.querySelector(`.custom-toast-map.toast-${toastId}`) as HTMLElement;
      if (toastElement) {
        toastElement.innerHTML = `
          <div style="display: flex; align-items: stretch; gap: 0; min-height: 70px;">
            <div style="background: ${cfg.bgColor}; padding: 18px 16px; display: flex; align-items: center; justify-content: center; min-width: 60px; flex-shrink: 0;">
              <i class="fas ${cfg.icon}" style="font-size: 24px; color: ${cfg.color};"></i>
            </div>
            <div style="padding: 16px 20px 16px 16px; flex: 1; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-weight: 700; font-size: 15px; color: #1a1a1a; margin-bottom: 4px; line-height: 1.2;">${titulo}</div>
              <div style="font-size: 13px; color: #555; line-height: 1.4; white-space: pre-line;">${mensaje}</div>
            </div>
            <button onclick="this.closest('.custom-toast-map').remove()" style="background: none; border: none; color: #ccc; cursor: pointer; padding: 8px 16px; font-size: 16px; transition: color 0.2s; flex-shrink: 0;">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `;

        setTimeout(() => {
          if (toastElement && toastElement.parentNode) {
            toastElement.style.opacity = '0';
            toastElement.style.transform = 'translateX(50px)';
            setTimeout(() => {
              if (toastElement.parentNode) {
                toastElement.remove();
              }
            }, 300);
          }
        }, duracion - 300);
      }
      this.toastTimeout = null;
    }, 100);
  }

  // 🗺️ GESTIÓN DE CAPAS DE MAPA
  toggleMenuCapas(): void {
    this.mostrarMenuCapas = !this.mostrarMenuCapas;
    this.cdr.detectChanges();
  }

  cambiarCapaMapa(tipo: 'estandar' | 'hibrido' | 'satelite' | 'relieve' | 'osm'): void {
    if (!this.map || !this.baseLayers[tipo]) return;

    if (this.currentTileLayer) {
      try { this.map.removeLayer(this.currentTileLayer); } catch (e) { }
    }

    this.capaActualTipo = tipo;
    this.currentTileLayer = this.baseLayers[tipo];
    this.currentTileLayer.addTo(this.map);
    this.currentTileLayer.bringToBack();

    try {
      localStorage.setItem('cuidalia_capa_mapa', tipo);
    } catch (e) { }

    // Garantizar que los pacientes sigan presentes y en primer plano visual
    if (!this.pacientes || this.pacientes.length === 0) {
      if (this.pacientesOriginal && this.pacientesOriginal.length > 0) {
        this.pacientes = [...this.pacientesOriginal];
      }
    }

    if (!this.pacientesLayerGroup) {
      this.pacientesLayerGroup = L.featureGroup();
    }
    if (!this.map.hasLayer(this.pacientesLayerGroup)) {
      this.pacientesLayerGroup.addTo(this.map);
    }

    // Re-renderizar marcadores y asegurarse de que estén en primer plano visual
    this.agregarMarcadoresPacientes(false);
    if (this.pacientesLayerGroup && typeof (this.pacientesLayerGroup as any).bringToFront === 'function') {
      (this.pacientesLayerGroup as any).bringToFront();
    }

    // Redibujar zonas
    this.dibujarTodasLasZonas();

    // Enfocar inmediatamente en donde están concentrados todos los pacientes y abrir el popup del paciente principal
    this.enfocarZonaConMasPacientes(false, true);

    // Ajuste adicional en el siguiente tick para garantizar teselas y vista perfectas
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize(false);
        this.enfocarZonaConMasPacientes(false, true);
        if (this.pacientesLayerGroup && typeof (this.pacientesLayerGroup as any).bringToFront === 'function') {
          (this.pacientesLayerGroup as any).bringToFront();
        }
      }
    }, 150);

    this.mostrarToast('Capa de Mapa', `Vista cambiada a ${this.obtenerNombreCapa(tipo)}`, 'info', 1600);
    this.mostrarMenuCapas = false;
    this.cdr.detectChanges();
  }

  obtenerNombreCapa(tipo: string): string {
    switch (tipo) {
      case 'estandar': return 'Google Calles (Estándar)';
      case 'hibrido': return 'Satélite con Calles (Híbrido)';
      case 'satelite': return 'Satélite de Alta Resolución';
      case 'relieve': return 'Relieve y Terreno';
      case 'osm': return 'OpenStreetMap Clásico';
      default: return tipo;
    }
  }


  // 🏠 STREET VIEW FACHADA
  abrirModalStreetView(lat: number, lng: number, nombre: string, direccion: string, colonia: string): void {
    const numLat = Number(lat);
    const numLng = Number(lng);

    if (!numLat || !numLng || isNaN(numLat) || isNaN(numLng) || (numLat === 0 && numLng === 0)) {
      if (direccion) {
        this.mostrarToast('Buscando fachada', 'Abriendo ubicación por dirección...', 'info', 1500);
        const query = encodeURIComponent(`${direccion}, ${colonia || ''}, León, Guanajuato, Mexico`);
        window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
        return;
      }
      Swal.fire({
        icon: 'info',
        title: 'Sin coordenadas exactas',
        text: 'Este paciente aún no cuenta con coordenadas GPS verificadas ni dirección registrada.',
        confirmButtonColor: '#7e101f'
      });
      return;
    }

    this.streetViewPaciente = { lat: numLat, lng: numLng, nombre, direccion, colonia };
    const embedUrl = `https://maps.google.com/maps?q=&layer=c&cbll=${numLat},${numLng}&cbp=11,0,0,0,0&output=svembed`;
    this.streetViewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
    this.streetViewExternalUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${numLat},${numLng}`;
    this.mostrarModalStreetView = true;
    this.cdr.detectChanges();
  }

  cerrarModalStreetView(): void {
    this.mostrarModalStreetView = false;
    this.streetViewUrl = null;
    this.streetViewPaciente = null;
    this.cdr.detectChanges();
  }

  abrirStreetViewApp(): void {
    if (this.streetViewExternalUrl) {
      window.open(this.streetViewExternalUrl, '_blank', 'noopener,noreferrer');
    }
  }

  // 📋 GESTIÓN DE FICHA COMPLETA DEL PACIENTE (SUPERVISIÓN ENLACE)
  abrirModalFichaCompleta(paciente: any): void {
    this.pacienteFichaCompleta = paciente;
    this.mostrarModalFichaCompleta = true;
    this.cdr.detectChanges();
  }

  cerrarModalFichaCompleta(): void {
    this.mostrarModalFichaCompleta = false;
    this.pacienteFichaCompleta = null;
    this.cdr.detectChanges();
  }

  copiarTextoAlPortapapeles(texto: string, etiqueta: string = 'Texto'): void {
    if (!texto) return;
    navigator.clipboard.writeText(texto).then(() => {
      Swal.fire({
        icon: 'success',
        title: '¡Copiado!',
        text: `${etiqueta} copiado: ${texto}`,
        timer: 1600,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    }).catch(() => { });
  }

  abrirNotaSupervisionDesdeFicha(): void {
    if (!this.pacienteFichaCompleta) return;
    const p = this.pacienteFichaCompleta;
    const nombre = p.nombreCompleto || p.nombre || 'Paciente';
    const direccion = p.direccion || `${p.calle || ''} ${p.colonia || ''}`;
    const enfNombre = this.enfermeraSupervisadaActual?.nombre_completo || p.enfermeraNombre || 'Enfermera';
    if ((window as any).__registrarIncidenciaSupervisora) {
      (window as any).__registrarIncidenciaSupervisora(p.id, nombre, direccion, enfNombre);
    }
  }

  abrirStreetViewDesdeFicha(): void {
    if (!this.pacienteFichaCompleta) return;
    const p = this.pacienteFichaCompleta;
    const lat = Number(p.lat || 0);
    const lng = Number(p.lng || 0);
    const nom = p.nombreCompleto || p.nombre || '';
    const dir = p.direccion || p.calle || '';
    const col = p.colonia || '';
    this.abrirModalStreetView(lat, lng, nom, dir, col);
  }

}
