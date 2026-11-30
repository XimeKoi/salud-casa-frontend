import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { MenuService } from '../../services/menu.service';
import { NotificacionesService } from '../../services/notificaciones.service';
import { EnlaceService } from '../../services/enlace.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
  sidebarOpen = false;
  cantidadNotificaciones = 0;
  totalIncidenciasPendientes = 0;
  esRutaMapa = true;

  // Estado de conexión y PWA
  isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  isStandalone = false;
  deferredPrompt: any = null;
  canInstall = false;
  isIos = false;
  private onlineListener?: () => void;
  private offlineListener?: () => void;

  private menuSub?: Subscription;
  private routerSub?: Subscription;
  private notifSub?: Subscription;
  private incSub?: Subscription;

  constructor(
    private router: Router,
    public menuService: MenuService,
    private notificacionesService: NotificacionesService,
    private enlaceService: EnlaceService,
    private cdr: ChangeDetectorRef
  ) {
    this.calcularEsRutaMapa();
    this.routerSub = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.actualizarEsRutaMapa();
    });
  }

  ngOnInit() {
    this.menuSub = this.menuService.sidebarOpen.subscribe(open => {
      this.sidebarOpen = open;
      this.cdr.markForCheck();
    });

    this.notificacionesService.cargarNotificaciones();
    this.notifSub = this.notificacionesService.getContador().subscribe(c => {
      this.cantidadNotificaciones = Number(c?.noLeidas || 0);
      this.cdr.markForCheck();
    });

    if (this.isEnlace || this.isDistrital) {
      this.incSub = this.enlaceService.getIncidenciasPendientesCount().subscribe(count => {
        this.totalIncidenciasPendientes = count;
        this.cdr.markForCheck();
      });
      this.enlaceService.getIncidencias().subscribe();
    }

    if (typeof window !== 'undefined') {
      this.isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;

      const ua = window.navigator.userAgent.toLowerCase();
      this.isIos = /iphone|ipad|ipod/.test(ua) && !(window as any).MSStream;

      this.onlineListener = () => {
        this.isOnline = true;
        this.cdr.markForCheck();
      };
      this.offlineListener = () => {
        this.isOnline = false;
        this.cdr.markForCheck();
      };

      window.addEventListener('online', this.onlineListener);
      window.addEventListener('offline', this.offlineListener);

      if ((window as any).__cuidaliaInstallPrompt) {
        this.deferredPrompt = (window as any).__cuidaliaInstallPrompt;
        this.canInstall = true;
      }

      window.addEventListener('beforeinstallprompt', (e: Event) => {
        e.preventDefault();
        this.deferredPrompt = e;
        (window as any).__cuidaliaInstallPrompt = e;
        this.canInstall = true;
        this.cdr.markForCheck();
      });
    }
  }

  instalarApp() {
    const promptEvent = this.deferredPrompt || (window as any).__cuidaliaInstallPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      promptEvent.userChoice.then((choice: any) => {
        if (choice && choice.outcome === 'accepted') {
          this.canInstall = false;
        }
        this.deferredPrompt = null;
        (window as any).__cuidaliaInstallPrompt = null;
      });
    } else if (this.isIos) {
      alert('Para instalar en iPhone/iPad: abre el enlace en Safari, toca Compartir y luego "Agregar a inicio".');
    } else {
      alert('Para instalar en tu celular o tablet: abre el enlace en Chrome, toca los 3 puntos (⋮) arriba a la derecha y selecciona "Instalar aplicación".');
    }
  }

  ngOnDestroy() {
    this.menuSub?.unsubscribe();
    this.routerSub?.unsubscribe();
    this.notifSub?.unsubscribe();
    this.incSub?.unsubscribe();
    if (typeof window !== 'undefined') {
      if (this.onlineListener) window.removeEventListener('online', this.onlineListener);
      if (this.offlineListener) window.removeEventListener('offline', this.offlineListener);
    }
  }

  private calcularEsRutaMapa(): boolean {
    const rawUrl = this.router.url.split('?')[0].replace(/\/+$/, '');
    this.esRutaMapa = rawUrl === '/dashboard' || rawUrl === '';
    return this.esRutaMapa;
  }

  isRutaActiva(ruta: string): boolean {
    const rawUrl = this.router.url.split('?')[0].replace(/\/+$/, '');
    if (ruta === '/dashboard') {
      return rawUrl === '/dashboard' || rawUrl === '';
    }
    return rawUrl.startsWith(ruta);
  }

  private actualizarEsRutaMapa() {
    this.calcularEsRutaMapa();
    this.cdr.markForCheck();
  }

  toggleSidebar() {
    this.menuService.toggleMenu();
  }

  closeSidebar() {
    this.menuService.cerrarMenu();
  }

  get totalNotificaciones(): number {
    return this.cantidadNotificaciones;
  }

  get nombreUsuario(): string {
    try {
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        if (u.nombre) {
          const primerNombre = u.nombre.trim().split(' ')[0];
          return primerNombre.toUpperCase();
        }
        if (u.username) {
          return u.username.toUpperCase();
        }
      }
      if (this.isEnlace) {
        return 'ALMA';
      }
      if (this.isDistrital) {
        return 'RAFAEL';
      }
    } catch (e) {}
    return 'ALMA';
  }

  get isDistrital(): boolean {
    try {
      const rol = localStorage.getItem('rol');
      if (rol === 'distrital') return true;
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        return u.role === 'distrital';
      }
    } catch (e) {}
    return false;
  }

  get isEnlace(): boolean {
    try {
      const rol = localStorage.getItem('rol');
      if (rol === 'enlace') return true;
      const userStr = localStorage.getItem('userData');
      if (userStr) {
        const u = JSON.parse(userStr);
        return u.role === 'enlace';
      }
    } catch (e) {}
    return false;
  }

  navigateTo(section: string) {
    console.log(`Navegando a: ${section}`);
    this.closeSidebar();
    switch (section) {
      case 'distrital-dashboard':
        this.router.navigate(['/distrital/dashboard']);
        break;
      case 'distrital-enfermeras':
        this.router.navigate(['/distrital/enfermeras']);
        break;
      case 'distrital-rendimiento':
        this.router.navigate(['/distrital/rendimiento']);
        break;
      case 'distrital-pacientes':
        this.router.navigate(['/distrital/pacientes']);
        break;
      case 'distrital-incidencias':
        this.router.navigate(['/distrital/incidencias']);
        break;
      case 'distrital-evidencias':
        this.router.navigate(['/distrital/evidencias']);
        break;
      case 'evidencias':
        this.router.navigate(['/evidencias']);
        break;
      case 'enlace-dashboard':
        this.router.navigate(['/enlace/dashboard']);
        break;
      case 'enlace-enfermeras':
        this.router.navigate(['/enlace/enfermeras']);
        break;
      case 'enlace-rendimiento':
        this.router.navigate(['/enlace/rendimiento']);
        break;
      case 'enlace-pacientes':
        this.router.navigate(['/enlace/pacientes']);
        break;
      case 'enlace-incidencias':
        this.router.navigate(['/enlace/incidencias']);
        break;
      case 'enlace-evidencias':
        this.router.navigate(['/enlace/evidencias']);
        break;
      case 'dashboard':
        this.router.navigate(['/dashboard']);
        break;
      case 'dashboard-salud':
        this.router.navigate(['/dashboard-salud']);
        break;
      case 'calendario':
        this.router.navigate(['/calendario']);
        break;
      case 'notificaciones':
        this.router.navigate(['/notificaciones']);
        break;
      case 'pacientes':
        this.router.navigate(['/pacientes']);
        break;
      case 'incidencias':
        this.router.navigate(['/incidencias']);
        break;
      case 'perfil':
        this.router.navigate(['/perfil']);
        break;
      default:
        this.router.navigate(['/dashboard']);
    }
  }

  mostrarNotificaciones() {
    this.router.navigate(['/notificaciones']);
    this.closeSidebar();
  }

  irAPerfil() {
    this.router.navigate(['/perfil']);
    this.closeSidebar();
  }

  irAlMapa() {
    this.router.navigate(['/dashboard']);
    this.closeSidebar();
  }

  logout() {
    console.log('Cerrando sesión...');
    if (typeof document !== 'undefined') {
      document.body.classList.remove('theme-distrital');
    }
    this.notificacionesService.limpiarEstadoEnMemoria();
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('user_role');
    localStorage.removeItem('userData');
    localStorage.removeItem('usuario');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('user_role');
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('enlace_enfermera_mapa');
    this.router.navigate(['/login']);
  }
}