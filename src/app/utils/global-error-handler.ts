import { ErrorHandler, Injectable } from '@angular/core';

/**
 * Manejador global de errores: detecta fallos de carga de lazy chunks tras un despliegue
 * reciente y recarga la aplicación de forma segura (máximo 1 vez cada 30s para evitar bucles).
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: any): void {
    const message = String(error?.message || error?.rejection?.message || error || '');
    const esErrorChunk =
      /ChunkLoadError/i.test(message) ||
      /Loading chunk [\d]+ failed/i.test(message) ||
      /Failed to fetch dynamically imported module/i.test(message) ||
      /Importing a module script failed/i.test(message);

    if (esErrorChunk && typeof window !== 'undefined') {
      try {
        const now = Date.now();
        const lastReload = Number(sessionStorage.getItem('cuidalia_chunk_reload_at') || '0');
        if (!lastReload || now - lastReload > 30000) {
          sessionStorage.setItem('cuidalia_chunk_reload_at', String(now));
          window.location.reload();
          return;
        }
      } catch {
        // Ignorar si sessionStorage no está disponible
      }
    }

    console.error('[Cuidalia ErrorHandler]', error);
  }
}
