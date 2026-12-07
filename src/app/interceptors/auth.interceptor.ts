// src/app/interceptors/auth.interceptor.ts

import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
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

  if (
    token &&
    token !== 'null' &&
    token !== 'undefined' &&
    token.trim() !== '' &&
    !req.headers.has('Authorization')
  ) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token.trim()}`
      }
    });
    return next(authReq);
  }

  return next(req);
};
