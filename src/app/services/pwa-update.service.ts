import { Injectable, inject } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter, interval } from 'rxjs';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class PwaUpdateService {
  private readonly swUpdate = inject(SwUpdate);
  private inicializado = false;
  private avisoMostrado = false;
  private ultimoChequeo = 0;

  /** Inicia la escucha de nuevas versiones del Service Worker y estados irrecuperables */
  init(): void {
    if (this.inicializado || !this.swUpdate.isEnabled) {
      return;
    }
    this.inicializado = true;

    this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe(() => {
        if (this.avisoMostrado) return;
        this.avisoMostrado = true;

        Swal.fire({
          icon: 'info',
          title: 'Nueva versión disponible',
          text: 'Hay mejoras recientes en Cuidalia listas para aplicarse.',
          showCancelButton: true,
          confirmButtonText: 'Actualizar ahora',
          cancelButtonText: 'Más tarde',
          confirmButtonColor: '#691c32',
          cancelButtonColor: '#6b7280'
        }).then((result) => {
          if (result.isConfirmed) {
            document.location.reload();
          } else {
            this.avisoMostrado = false;
          }
        });
      });

    this.swUpdate.unrecoverable.subscribe((event) => {
      console.warn('⚠️ Caché de PWA inconsistente, recargando aplicación:', event.reason);
      document.location.reload();
    });

    // Chequeo inicial y periódico cada 15 minutos
    setTimeout(() => this.verificarActualizacion(), 5000);
    interval(15 * 60 * 1000).subscribe(() => this.verificarActualizacion());

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.verificarActualizacion();
        }
      });
    }
  }

  private verificarActualizacion(): void {
    const ahora = Date.now();
    if (ahora - this.ultimoChequeo < 120_000) {
      return;
    }
    this.ultimoChequeo = ahora;
    this.swUpdate.checkForUpdate().catch(() => {
      // Sin conexión o worker no listo; ignorar silenciosamente
    });
  }
}
