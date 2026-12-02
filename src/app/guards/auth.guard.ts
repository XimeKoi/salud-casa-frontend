// src/app/guards/auth.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

function obtenerRolActual(): string {
  try {
    const rolDirecto = (localStorage.getItem('rol') || '').trim().toLowerCase();
    if (rolDirecto && rolDirecto !== 'null' && rolDirecto !== 'undefined') {
      return rolDirecto;
    }
    const userStr = localStorage.getItem('userData');
    if (userStr && userStr !== 'null' && userStr !== 'undefined') {
      const u = JSON.parse(userStr);
      const r = (u?.role || u?.rol || '').toString().trim().toLowerCase();
      if (r) return r;
    }
  } catch (e) { }
  return '';
}

function tieneSesionValida(): boolean {
  try {
    const checkVal = (v: string | null) =>
      Boolean(v && v !== 'null' && v !== 'undefined' && v.trim() !== '');

    const userStr = localStorage.getItem('userData');
    let userValido = false;
    if (checkVal(userStr)) {
      const parsed = JSON.parse(userStr!);
      userValido = Boolean(parsed && typeof parsed === 'object' && (parsed.id || parsed.nombre || parsed.nombreCompleto || parsed.role || parsed.rol));
    }

    const tokenValido = checkVal(localStorage.getItem('token'));
    const rolValido = Boolean(obtenerRolActual());
    const isAuthFlag = localStorage.getItem('isAuthenticated') === 'true';

    return userValido || (isAuthFlag && (rolValido || tokenValido));
  } catch (e) {
    return false;
  }
}

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (tieneSesionValida()) {
    return true;
  }

  console.warn('⛔ Acceso denegado. Redirigiendo a /login desde:', state.url);
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};

export const publicGuard: CanActivateFn = () => {
  const router = inject(Router);

  if (tieneSesionValida()) {
    const rol = obtenerRolActual();
    if (rol === 'distrital') return router.createUrlTree(['/distrital/dashboard']);
    if (rol === 'enlace') return router.createUrlTree(['/enlace/dashboard']);
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};

/** Solo Jefatura Distrital (o admin/supervisor distrital) */
export const distritalGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (!tieneSesionValida()) {
    return router.createUrlTree(['/login']);
  }
  const rol = obtenerRolActual();
  if (rol === 'distrital' || rol === 'admin') {
    return true;
  }
  console.warn('⛔ Acceso restringido a Jefatura Distrital. Rol actual:', rol);
  return router.createUrlTree([rol === 'enlace' ? '/enlace/dashboard' : '/dashboard']);
};

/** Supervisión Enlace o Jefatura Distrital */
export const enlaceGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (!tieneSesionValida()) {
    return router.createUrlTree(['/login']);
  }
  const rol = obtenerRolActual();
  if (rol === 'enlace' || rol === 'distrital' || rol === 'admin') {
    return true;
  }
  console.warn('⛔ Acceso restringido a Supervisión Enlace. Rol actual:', rol);
  return router.createUrlTree(['/dashboard']);
};
