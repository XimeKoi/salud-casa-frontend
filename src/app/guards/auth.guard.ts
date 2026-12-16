// src/app/guards/auth.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { generarFirmaSesion } from '../utils/security.util';

function obtenerRolActual(): string {
  try {
    const userStr = localStorage.getItem('userData');
    let rolUser = '';
    if (userStr && userStr !== 'null' && userStr !== 'undefined') {
      const u = JSON.parse(userStr);
      rolUser = (u?.role || u?.rol || '').toString().trim().toLowerCase();
    }
    const rolDirecto = (localStorage.getItem('rol') || '').trim().toLowerCase();
    if (rolDirecto && rolUser && rolDirecto !== rolUser) {
      // Si alguien alteró manualmente 'rol' distinto a su userData real, confiar en userData o invalidar
      return '';
    }
    if (rolDirecto && rolDirecto !== 'null' && rolDirecto !== 'undefined') {
      return rolDirecto;
    }
    if (rolUser) return rolUser;
  } catch (e) { }
  return '';
}

function tieneSesionValida(): boolean {
  try {
    const checkVal = (v: string | null) =>
      Boolean(v && v !== 'null' && v !== 'undefined' && v.trim() !== '');

    const userStr = localStorage.getItem('userData');
    let userValido = false;
    let parsed: any = null;
    if (checkVal(userStr)) {
      parsed = JSON.parse(userStr!);
      userValido = Boolean(parsed && typeof parsed === 'object' && (parsed.id || parsed.nombre || parsed.nombreCompleto || parsed.role || parsed.rol));
    }

    const rolValido = obtenerRolActual();
    const sigGuardada = localStorage.getItem('cuidalia_session_sig');
    if (parsed && rolValido) {
      const uid = parsed?.id ?? parsed?.idEnfermera ?? parsed?.username ?? '';
      const esperada = generarFirmaSesion(uid, rolValido);
      if (!sigGuardada || sigGuardada !== esperada) {
        return false;
      }
    }

    const tokenValido = checkVal(localStorage.getItem('token'));
    const isAuthFlag = localStorage.getItem('isAuthenticated') === 'true';

    return (userValido && Boolean(rolValido)) || (isAuthFlag && (Boolean(rolValido) || tokenValido));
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

/** Redirige a cada rol a su panel principal si intenta abrir /dashboard */
export const enfermeraGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (!tieneSesionValida()) {
    return router.createUrlTree(['/login']);
  }
  const rol = obtenerRolActual();
  if (rol === 'distrital') {
    return router.createUrlTree(['/distrital/dashboard']);
  }
  if (rol === 'enlace') {
    return router.createUrlTree(['/enlace/dashboard']);
  }
  return true;
};
