// src/app/interceptors/auth.interceptor.ts

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';
import { OfflineSyncService } from '../services/offline-sync.service';

let sesionExpiradaEnProceso = false;

function limpiarSesionLocal(): void {
  const keys = ['token', 'userData', 'rol', 'isAuthenticated', 'cuidalia_session_sig'];
  for (const key of keys) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignorar si storage está bloqueado
    }
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const offlineSync = inject(OfflineSyncService);

  // Adjuntar Bearer token únicamente hacia nuestro backend oficial
  const esApiPropia =
    req.url.startsWith(environment.apiUrl) ||
    req.url.includes('salud-casa-backend-production.up.railway.app');

  if (!esApiPropia) {
    return next(req);
  }

  let token: string | null = null;
  try {
    token = localStorage.getItem('token');
  } catch {
    token = null;
  }

  let requestFinal = req;
  if (
    token &&
    token !== 'null' &&
    token !== 'undefined' &&
    token.trim() !== '' &&
    !req.headers.has('Authorization')
  ) {
    requestFinal = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token.trim()}`
      }
    });
  }

  return next(requestFinal).pipe(
    catchError((error: HttpErrorResponse) => {
      const esEndpointLogin = req.url.includes('/auth/login') || req.url.endsWith('/login');
      const teniaToken = Boolean(token && token !== 'null' && token !== 'undefined' && token.trim() !== '');

      if (error.status === 0 && !esEndpointLogin && !req.headers.has('X-Offline-Replay')) {
        const m = req.method.toUpperCase();
        if (m === 'POST' || m === 'PATCH' || m === 'PUT') {
          offlineSync.encolar(m, req.urlWithParams, req.body);
        }
      }

      if (error.status === 401 && !esEndpointLogin && teniaToken && !sesionExpiradaEnProceso) {
        sesionExpiradaEnProceso = true;
        limpiarSesionLocal();
        router.navigate(['/login']);
        Swal.fire({
          icon: 'warning',
          title: 'Sesión expirada',
          text: 'Por seguridad, tu sesión ha expirado. Inicia sesión nuevamente.',
          confirmButtonText: 'Entendido',
          confirmButtonColor: '#691c32'
        }).finally(() => {
          sesionExpiradaEnProceso = false;
        });
      }

      return throwError(() => error);
    })
  );
};
