import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

export interface OfflineSyncItem {
  id: string;
  method: 'POST' | 'PATCH' | 'PUT';
  url: string;
  body: any;
  timestamp: number;
}

const OFFLINE_QUEUE_KEY = 'cuidalia_offline_sync_queue';
const MAX_QUEUE_SIZE = 100;

@Injectable({
  providedIn: 'root'
})
export class OfflineSyncService {
  private readonly http = inject(HttpClient);
  private inicializado = false;
  private sincronizando = false;

  /** Inicia la escucha de reconexión a internet para sincronizar cambios pendientes */
  init(): void {
    if (this.inicializado || typeof window === 'undefined') {
      return;
    }
    this.inicializado = true;

    window.addEventListener('online', () => {
      this.procesarCola();
    });

    if (navigator.onLine && this.obtenerCola().length > 0) {
      setTimeout(() => this.procesarCola(), 4000);
    }
  }

  /** Encola una petición mutadora que falló por falta de red */
  encolar(method: string, url: string, body: any): void {
    const upper = method.toUpperCase();
    if (upper !== 'POST' && upper !== 'PATCH' && upper !== 'PUT') {
      return;
    }

    const cola = this.obtenerCola();
    cola.push({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      method: upper,
      url,
      body: body ?? {},
      timestamp: Date.now()
    });

    const recortada = cola.length > MAX_QUEUE_SIZE ? cola.slice(-MAX_QUEUE_SIZE) : cola;
    this.guardarCola(recortada);
  }

  get pendientesCount(): number {
    return this.obtenerCola().length;
  }

  async procesarCola(): Promise<void> {
    if (this.sincronizando || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return;
    }

    const cola = this.obtenerCola();
    if (cola.length === 0) {
      return;
    }

    this.sincronizando = true;
    const restantes: OfflineSyncItem[] = [];
    let sincronizados = 0;

    try {
      for (let i = 0; i < cola.length; i++) {
        const item = cola[i];
        try {
          const headers = new HttpHeaders({ 'X-Offline-Replay': '1' });
          await firstValueFrom(
            this.http.request(item.method, item.url, { body: item.body, headers })
          );
          sincronizados++;
        } catch (err: any) {
          // Si volvió a fallar por red, conservar este y los siguientes
          if (!err || err.status === 0) {
            restantes.push(...cola.slice(i));
            break;
          }
          // Si fue error 4xx/5xx del servidor, descartar para no bloquear la cola infinitamente
        }
      }

      this.guardarCola(restantes);

      if (sincronizados > 0) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `Sincronización completada (${sincronizados})`,
          text: 'Se enviaron los cambios guardados sin conexión.',
          showConfirmButton: false,
          timer: 3200
        });
      }
    } finally {
      this.sincronizando = false;
    }
  }

  private obtenerCola(): OfflineSyncItem[] {
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private guardarCola(cola: OfflineSyncItem[]): void {
    try {
      if (cola.length === 0) {
        localStorage.removeItem(OFFLINE_QUEUE_KEY);
      } else {
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(cola));
      }
    } catch {
      // Ignorar si localStorage está lleno o bloqueado
    }
  }
}
