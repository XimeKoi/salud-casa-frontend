import '@angular/compiler';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Injector, runInInjectionContext } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { OfflineSyncService } from './offline-sync.service';

describe('OfflineSyncService', () => {
  let service: OfflineSyncService;
  let httpMock: { request: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    const storage: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => storage[k] ?? null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; }
    });
    vi.stubGlobal('navigator', { onLine: true });

    httpMock = { request: vi.fn() };
    const injector = Injector.create({
      providers: [
        { provide: HttpClient, useValue: httpMock },
        { provide: OfflineSyncService, useClass: OfflineSyncService }
      ]
    });
    service = runInInjectionContext(injector, () => injector.get(OfflineSyncService));
  });

  it('encola peticiones POST/PATCH/PUT e ignora GET', () => {
    service.encolar('GET', 'https://api.example.com/a', null);
    expect(service.pendientesCount).toBe(0);

    service.encolar('PATCH', 'https://api.example.com/p/1', { estatus: 'completada' });
    service.encolar('POST', 'https://api.example.com/v', { id: 1 });
    expect(service.pendientesCount).toBe(2);
  });

  it('reenvia la cola cuando regresa la conexion y la vacia al exito', async () => {
    httpMock.request.mockReturnValue(of({ ok: true }));
    service.encolar('PATCH', 'https://api.example.com/p/1', { estatus: 'completada' });
    expect(service.pendientesCount).toBe(1);

    await service.procesarCola();
    expect(httpMock.request).toHaveBeenCalledTimes(1);
    expect(service.pendientesCount).toBe(0);
  });

  it('conserva los elementos restantes si vuelve a fallar con status 0', async () => {
    httpMock.request.mockReturnValue(throwError(() => ({ status: 0 })));
    service.encolar('POST', 'https://api.example.com/v', { id: 9 });

    await service.procesarCola();
    expect(service.pendientesCount).toBe(1);
  });
});
