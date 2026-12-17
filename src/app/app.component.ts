import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { Subscription, filter } from 'rxjs';
import { OfflineSyncService } from './services/offline-sync.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  private swUpdate = inject(SwUpdate, { optional: true });
  public readonly offlineSync = inject(OfflineSyncService);
  private swSub?: Subscription;
  private swCheckInterval?: ReturnType<typeof setInterval>;
  private visibilityListener = () => {
    if (document.visibilityState === 'visible' && this.swUpdate && this.swUpdate.isEnabled) {
      this.swUpdate.checkForUpdate().catch(() => {});
    }
  };

  title = 'Cuidalia';
  mostrarSplash = signal<boolean>(true);
  splashAnimandoSalida = signal<boolean>(false);
  splashProgreso = signal<number>(10);
  splashEstadoTexto = signal<string>('Iniciando plataforma médica...');

  ngOnInit() {
    this.offlineSync.init();
    this.iniciarSecuenciaSplash();
    this.configurarActualizacionPWA();
  }

  ngOnDestroy() {
    this.swSub?.unsubscribe();
    if (this.swCheckInterval) {
      clearInterval(this.swCheckInterval);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibilityListener);
    }
  }

  private configurarActualizacionPWA() {
    if (!this.swUpdate || !this.swUpdate.isEnabled) return;

    console.log('🔄 [PWA] Service Worker activo, escuchando actualizaciones...');

    // 1. Cuando una nueva versión esté lista, activar inmediatamente y recargar sin borrar tiles offline
    this.swSub = this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe(() => {
        console.log('🚀 [PWA] ¡Nueva versión lista! Activando y recargando aplicación...');
        this.swUpdate!.activateUpdate().then(async () => {
          if ('caches' in window) {
            try {
              const names = await caches.keys();
              const paraLimpiar = names.filter(n => !n.includes('cuidalia-map-tiles'));
              await Promise.all(paraLimpiar.map(n => caches.delete(n)));
            } catch (e) { }
          }
          window.location.reload();
        });
      });

    // 2. Comprobar actualizaciones de inmediato al iniciar
    this.swUpdate.checkForUpdate().catch(() => {});

    // 3. Comprobar actualización cada vez que el usuario regresa a la app (visibilidad cambiada)
    document.addEventListener('visibilitychange', this.visibilityListener);

    // 4. Verificación periódica cada 45 segundos
    this.swCheckInterval = setInterval(() => {
      if (this.swUpdate && this.swUpdate.isEnabled) {
        this.swUpdate.checkForUpdate().catch(() => {});
      }
    }, 45000);
  }

  iniciarSecuenciaSplash() {
    const intervalo = setInterval(() => {
      this.splashProgreso.update(p => {
        if (p < 36) {
          this.splashEstadoTexto.set('Inicializando plataforma médica...');
          return p + 14;
        } else if (p < 76) {
          this.splashEstadoTexto.set('Conectando red territorial León...');
          return p + 16;
        } else if (p < 96) {
          this.splashEstadoTexto.set('¡Bienvenido a Cuidalia!');
          return 100;
        } else {
          clearInterval(intervalo);
          this.finalizarSplash();
          return 100;
        }
      });
    }, 185);
  }

  finalizarSplash() {
    setTimeout(() => {
      this.splashAnimandoSalida.set(true);
      setTimeout(() => {
        this.mostrarSplash.set(false);
      }, 460);
    }, 320);
  }

  omitirSplash() {
    this.splashAnimandoSalida.set(true);
    setTimeout(() => {
      this.mostrarSplash.set(false);
    }, 350);
  }
}
