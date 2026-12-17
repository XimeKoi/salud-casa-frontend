// src/app/utils/security.util.ts

/**
 * Escapa caracteres HTML peligrosos para prevenir inyección XSS
 * al renderizar textos de usuario dentro de popups o toasts HTML.
 */
export function escapeHtml(value: any): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Neutraliza inyección de fórmulas en Excel/CSV (CWE-1236) anteponiendo un apóstrofe
 * si un texto inicia con =, +, - o @, conservando números negativos válidos (ej. longitudes GPS).
 */
export function sanitizarCeldaExcel(value: any): any {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return value;
  const str = String(value);
  if (!str) return '';
  const trimmed = str.trimStart();
  if (/^-\d+(?:\.\d+)?$/.test(trimmed)) {
    return str;
  }
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Verifica que una URL pertenezca a un esquema seguro antes de abrirla o confiarla
 * en un visor de recursos (evita javascript:, data:text/html, vbscript:, etc.).
 */
export function esUrlRecursoSegura(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('blob:') ||
    lower.startsWith('data:application/pdf') ||
    lower.startsWith('data:image/')
  );
}

/**
 * Abre URLs externas seguras con noopener,noreferrer para prevenir reverse tabnabbing.
 */
export function abrirUrlExternaSegura(url: string | null | undefined): void {
  if (!esUrlRecursoSegura(url)) return;
  window.open(url!, '_blank', 'noopener,noreferrer');
}

/**
 * Genera una firma simple de integridad en cliente para detectar
 * alteraciones manuales de rol/usuario en localStorage.
 */
export function generarFirmaSesion(userId: any, rol: string): string {
  const raw = `CUIDALIA|${String(userId ?? '')}|${(rol || '').toLowerCase().trim()}|D03`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function guardarFirmaSesionDesdeStorage(): void {
  try {
    const rol = (localStorage.getItem('rol') || '').trim().toLowerCase();
    const userStr = localStorage.getItem('userData');
    if (!rol || !userStr) return;
    const u = JSON.parse(userStr);
    const uid = u?.id ?? u?.idEnfermera ?? u?.username ?? '';
    const sig = generarFirmaSesion(uid, rol);
    localStorage.setItem('cuidalia_session_sig', sig);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Limpia todas las llaves de sesión y cachés sensibles de pacientes/incidencias
 * al cerrar sesión para proteger privacidad en dispositivos compartidos.
 */
export function limpiarCachesSensiblesAlSalir(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (
        k === 'token' ||
        k === 'rol' ||
        k === 'user_role' ||
        k === 'userData' ||
        k === 'usuario' ||
        k === 'currentUser' ||
        k === 'isAuthenticated' ||
        k === 'cuidalia_session_sig' ||
        k === 'incidenciaPaciente' ||
        k.startsWith('cuidalia_pacientes_list_') ||
        k.startsWith('cuidalia_pacientes_raw_') ||
        k.startsWith('cuidalia_map_pacientes_') ||
        k.startsWith('incidencias_enf_') ||
        k.startsWith('incidencias_propias_ids_') ||
        k.startsWith('pacientes_auditoria_') ||
        k.startsWith('cuidalia_visitas_hoy_')
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }

    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('user_role');
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('enlace_enfermera_mapa');
    sessionStorage.removeItem('pacienteParaIncidencia');
    sessionStorage.removeItem('fromMap');
  } catch {
    // Ignore storage errors
  }
}
