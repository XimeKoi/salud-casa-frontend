import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import Swal from 'sweetalert2';
import { PwaUpdateService } from './services/pwa-update.service';
import { OfflineSyncService } from './services/offline-sync.service';
import { limpiarCachesSensiblesAlSalir } from './utils/security.util';

const INACTIVITY_TIMEOUT_MS = 45 * 60 * 1000;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  private readonly pwaUpdate = inject(PwaUpdateService);
  public readonly offlineSync = inject(OfflineSyncService);
  private readonly router = inject(Router);
  private inactivityTimer: any = null;
  private readonly actividadEventos = ['mousemove', 'keydown', 'touchstart', 'scroll', 'click'];
  private readonly onActividadUsuario = () => this.reiniciarTemporizadorInactividad();

  protected readonly title = signal('Cuidalia');
  mostrarSplash = signal<boolean>(true);
  splashAnimandoSalida = signal<boolean>(false);
  splashProgreso = signal<number>(10);
  splashEstadoTexto = signal<string>('Iniciando plataforma médica...');

  ngOnInit() {
    this.pwaUpdate.init();
    this.offlineSync.init();
    this.iniciarControlInactividad();
    this.iniciarSecuenciaSplash();
  }

  ngOnDestroy() {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }
    if (typeof window !== 'undefined') {
      for (const evt of this.actividadEventos) {
        window.removeEventListener(evt, this.onActividadUsuario);
      }
    }
  }

  private iniciarControlInactividad(): void {
    if (typeof window === 'undefined') return;
    for (const evt of this.actividadEventos) {
      window.addEventListener(evt, this.onActividadUsuario, { passive: true });
    }
    this.reiniciarTemporizadorInactividad();
  }

  private reiniciarTemporizadorInactividad(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
    }
    this.inactivityTimer = setTimeout(() => {
      try {
        const auth = localStorage.getItem('isAuthenticated') === 'true';
        if (!auth || this.router.url.startsWith('/login')) return;
        limpiarCachesSensiblesAlSalir();
        this.router.navigate(['/login']);
        Swal.fire({
          icon: 'info',
          title: 'Sesión cerrada por inactividad',
          text: 'Por seguridad de los datos de pacientes, la sesión se cerró tras 45 minutos sin actividad.',
          confirmButtonText: 'Entendido',
          confirmButtonColor: '#691c32'
        });
      } catch {
        // Ignorar errores de storage
      }
    }, INACTIVITY_TIMEOUT_MS);
  }

  iniciarSecuenciaSplash() {
    const intervalo = setInterval(() => {
      this.splashProgreso.update(p => {
        if (p < 38) {
          this.splashEstadoTexto.set('Cargando módulos operativos...');
          return p + 14;
        } else if (p < 72) {
          this.splashEstadoTexto.set('Sincronizando expedientes de salud...');
          return p + 16;
        } else if (p < 95) {
          this.splashEstadoTexto.set('¡Cercanía que cuida!');
          return p + 12;
        } else {
          clearInterval(intervalo);
          this.finalizarSplash();
          return 100;
        }
      });
    }, 200);
  }

  finalizarSplash() {
    setTimeout(() => {
      this.splashAnimandoSalida.set(true);
      setTimeout(() => {
        this.mostrarSplash.set(false);
      }, 650);
    }, 450);
  }

  omitirSplash() {
    this.splashAnimandoSalida.set(true);
    setTimeout(() => {
      this.mostrarSplash.set(false);
    }, 350);
  }
}
