// src/app/utils/direccion.util.ts

export interface DireccionDescompuesta {
  calle: string;
  numero: string;
  colonia: string;
  codigoPostal: string;
  referencias: string;
  calleNormalizada: string;
}

const REEMPLAZOS_MOJIBAKE: Record<string, string> = {
  '¢': 'O', '¡': 'I', '£': 'U', '¤': 'N', '¦': 'A',
  '¨': 'E', '©': 'O', 'ª': 'U', '«': 'N', '¬': 'A',
  '®': 'E', '¯': 'I', '°': 'O', '±': 'U', '²': 'N',
  '³': 'A', '´': 'E', 'µ': 'I', '¶': 'O', '·': 'U',
  '¸': 'N', '¹': 'A', 'º': 'E', '»': 'I', '¼': 'O',
  '½': 'U', '¾': 'N', '¿': 'A', 'V¡A': 'VIA', 'LE¢N': 'LEON'
};

export function limpiarMojibakeDireccion(texto: string): string {
  if (!texto) return '';
  let out = String(texto);
  for (const [buscar, reemplazar] of Object.entries(REEMPLAZOS_MOJIBAKE)) {
    if (out.includes(buscar)) {
      out = out.split(buscar).join(reemplazar);
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function normalizarTextoPlano(texto: string): string {
  if (!texto) return '';
  return limpiarMojibakeDireccion(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[#,.;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normaliza un nombre de calle para agrupar y filtrar de forma exacta
 * (unifica BLVD / BOULEVARD / BULEVAR, AV / AVENIDA, PRIV / PRIVADA, etc.).
 */
export function normalizarCalleKey(calle: string): string {
  if (!calle) return '';
  let s = normalizarTextoPlano(calle);
  // Corregir error común de captura: dígito '0' en medio/final de letras (ej. ACER0 -> ACERO, HIDALG0 -> HIDALGO)
  s = s.replace(/(?<=[A-Z])0(?=[A-Z]|$)/g, 'O').replace(/(?<=^|\s)0(?=[A-Z]{2,})/g, 'O');
  // Quitar prefijo genérico "CALLE " o "C " al inicio
  s = s.replace(/^(?:CALLE|C)\s+/i, '');
  // Unificar vialidades comunes
  s = s.replace(/\b(?:BOULEVARD|BULEVARD|BULEVAR|BLVRD|BLD|BLV)\b/g, 'BLVD');
  s = s.replace(/\b(?:AVENIDA|AVDA)\b/g, 'AV');
  s = s.replace(/\b(?:PROLONGACION|PROL)\b/g, 'PROL');
  s = s.replace(/\b(?:PRIVADA|PRIV)\b/g, 'PRIV');
  s = s.replace(/\b(?:CERRADA|CDA)\b/g, 'CDA');
  s = s.replace(/\b(?:CALZADA|CALZ)\b/g, 'CALZ');
  s = s.replace(/\b(?:ANDADOR|AND)\b/g, 'AND');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Valida si una cadena corresponde realmente a un nombre de calle
 * (descarta números sueltos como "119", "#S/N", "S/N", "SN", "N/A", etc.).
 */
export function esNombreCalleValido(calle: string): boolean {
  const key = normalizarCalleKey(calle);
  if (!key || key.length < 3) return false;
  // Debe contener al menos 2 letras seguidas (descarta "119", "204-A", "#12", etc.)
  if (!/[A-Z]{2,}/.test(key)) return false;
  // Descartar valores vacíos o marcadores sin calle
  if (/^(?:S\s*\/?\s*N|SN|S\s+N|NA|N\s*\/?\s*A|SIN\s+CALLE|SIN\s+DATO|SIN\s+DIRECCION|NO\s+ENCONTRAD[AO]|NINGUN[AO]|DESCONOCID[AO]|PENDIENTE|NULL|UNDEFINED)$/.test(key)) {
    return false;
  }
  return true;
}

function esSegmentoCiudadOEstado(seg: string): boolean {
  const n = normalizarTextoPlano(seg);
  if (!n) return true;
  return /^(?:LEON|LEON DE LOS ALDAMA|GUANAJUATO|GTO|MEXICO|MEX|LEON GTO|LEON GUANAJUATO)$/.test(n);
}

function limpiarPrefijoColonia(col: string): string {
  if (!col) return '';
  let c = limpiarMojibakeDireccion(col)
    .replace(/^(?:COLONIA|COL\.?|FRACCIONAMIENTO|FRACC\.?)\s+/i, '')
    .replace(/,?\s*(?:LEON|GUANAJUATO|GTO\.?|MEXICO)\b.*$/i, '')
    .replace(/\bC\.?\s*P\.?\s*\d{5}\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (esSegmentoCiudadOEstado(c)) return '';
  return c.toUpperCase();
}

function esSegmentoNumeroCasa(seg: string): boolean {
  const t = seg.trim();
  if (!t) return false;
  return /^(?:#|NO\.?\s*|NUM\.?\s*|N[ÚU]MERO\s*)?(?:\d{1,6}(?:\s*[-/]\s*[A-Z0-9]{1,5})?(?:\s*(?:BIS|INT\.?|INTERIOR|DEPTO\.?|MZ\.?|LT\.?)\s*[A-Z0-9-]*)?|[A-Z]?\d{1,5}[A-Z]?|S\/N|SIN\s+N[ÚU]MERO)$/i.test(t);
}

function limpiarNumeroCasa(seg: string): string {
  return limpiarMojibakeDireccion(seg)
    .replace(/^(?:#\s*|NO\.?\s*|NUM\.?\s*|N[ÚU]MERO\s*)/i, '')
    .replace(/^[-,.\s]+|[-,.\s]+$/g, '')
    .toUpperCase();
}

/**
 * Extrae número de casa al final de una cadena de calle sin romper nombres
 * que empiezan con número (ej. "5 DE MAYO", "20 DE ENERO", "16 DE SEPTIEMBRE").
 */
function separarCalleYNumero(texto: string): { calle: string; numero: string } {
  const limpio = limpiarMojibakeDireccion(texto).replace(/,\s*$/, '').trim();
  if (!limpio) return { calle: '', numero: '' };

  // Caso 1: Trae marcador explícito (#, No., Num., S/N)
  const matchExplicito = limpio.match(/^(.*?)\s*(?:#|NO\.?|NUM\.?|N[ÚU]MERO)\s*([A-Z0-9][A-Z0-9\-/\s]*)$/i);
  if (matchExplicito && matchExplicito[1].trim().length >= 2) {
    return {
      calle: matchExplicito[1].replace(/[,\s]+$/, '').trim().toUpperCase(),
      numero: limpiarNumeroCasa(matchExplicito[2])
    };
  }

  // Caso 2: S/N o SIN NUMERO al final
  const matchSN = limpio.match(/^(.*?)\s+(S\/N|SIN\s+N[ÚU]MERO)$/i);
  if (matchSN && matchSN[1].trim().length >= 2) {
    return {
      calle: matchSN[1].replace(/[,\s]+$/, '').trim().toUpperCase(),
      numero: 'S/N'
    };
  }

  // Caso 3: Número exterior al final tras espacio (ej. "BLVD HIDALGO 5803", "URANIO 104-A", "TORNEROS 119 INT 2")
  const matchFinal = limpio.match(/^(.*\S)\s+(\d{1,6}(?:[-/]?[A-Z0-9]{1,4})?(?:\s+(?:BIS|INT\.?|INTERIOR|DEPTO\.?)\s*[A-Z0-9-]+)?)$/i);
  if (matchFinal && matchFinal[1].trim().length >= 2) {
    // Evitar cortar fechas/nombres tipo "CALLE 16 DE SEPTIEMBRE" o "SECCION 5"
    const calleCandidata = matchFinal[1].replace(/[,\s]+$/, '').trim();
    if (!/\b(?:DE|DEL|SECCION|ETAPA|FASE|ZONA|MANZANA|LOTE)\s*$/i.test(calleCandidata)) {
      return {
        calle: calleCandidata.toUpperCase(),
        numero: limpiarNumeroCasa(matchFinal[2])
      };
    }
  }

  return { calle: limpio.toUpperCase(), numero: '' };
}

/**
 * Descompone cualquier registro de paciente (del backend o local) en
 * Calle, Número, Colonia, Código Postal y Referencias completamente separadas.
 */
export function descomponerDireccion(p: any): DireccionDescompuesta {
  if (!p) {
    return {
      calle: '',
      numero: '',
      colonia: '',
      codigoPostal: '',
      referencias: '',
      calleNormalizada: ''
    };
  }

  const dirRaw = limpiarMojibakeDireccion(p.direccion || '');

  // 1. Separar referencias (nunca deben mezclarse con calle/número/colonia)
  let dirSinRefs = dirRaw;
  const refsPartes: string[] = [];

  const pipeIdx = dirRaw.indexOf('|');
  if (pipeIdx !== -1) {
    dirSinRefs = dirRaw.substring(0, pipeIdx).trim();
    const refAfterPipe = dirRaw
      .substring(pipeIdx + 1)
      .replace(/^\s*(?:REFS?\.?\s*:?|REFERENCIAS?\s*:?)\s*/i, '')
      .trim();
    if (refAfterPipe) refsPartes.push(refAfterPipe);
  } else {
    const refMatch = dirRaw.match(/(?:REFS?\.?\s*:|REFERENCIAS?\s*:)\s*(.+)$/i);
    if (refMatch && typeof refMatch.index === 'number') {
      dirSinRefs = dirRaw.substring(0, refMatch.index).trim();
      if (refMatch[1].trim()) refsPartes.push(refMatch[1].trim());
    }
  }

  for (const r of [p.referencias, p.ref1, p.ref2]) {
    const cleanR = limpiarMojibakeDireccion(r || '');
    if (cleanR && !refsPartes.some(existing => normalizarTextoPlano(existing) === normalizarTextoPlano(cleanR))) {
      refsPartes.push(cleanR);
    }
  }

  // 2. Extraer Código Postal (campo explícito o C.P. 37xxx / 5 dígitos en dirección)
  let codigoPostal = String(p.codigoPostal || p.codigo_postal || p.cp || '').replace(/\D/g, '').slice(0, 5);
  if (!codigoPostal) {
    const cpExplicito = dirSinRefs.match(/\bC\.?\s*P\.?\s*(\d{5})\b/i);
    if (cpExplicito) {
      codigoPostal = cpExplicito[1];
    } else {
      const cpLeon = dirSinRefs.match(/\b(37\d{3})\b/);
      if (cpLeon) codigoPostal = cpLeon[1];
    }
  }
  const dirSinCp = dirSinRefs
    .replace(/\bC\.?\s*P\.?\s*\d{5}\b/gi, '')
    .replace(codigoPostal ? new RegExp(`\\b${codigoPostal}\\b`, 'g') : /$^/, '')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+/g, ' ')
    .trim();

  // 3. Campos directos si ya existen en el objeto paciente
  let calle = limpiarMojibakeDireccion(p.calle || '').toUpperCase();
  const numExtRaw = limpiarMojibakeDireccion(p.numeroExt || p.numeroExterior || p.numExt || p.numero_exterior || '');
  const numIntRaw = limpiarMojibakeDireccion(p.numeroInt || p.numeroInterior || p.numInt || p.numero_interior || '');
  let numero = '';
  if (numExtRaw) {
    numero = limpiarNumeroCasa(numExtRaw);
    if (numIntRaw) numero = `${numero} INT. ${limpiarNumeroCasa(numIntRaw)}`;
  } else if (numIntRaw) {
    numero = `INT. ${limpiarNumeroCasa(numIntRaw)}`;
  }

  let colonia = limpiarPrefijoColonia(p.colonia || '');

  // Si `calle` venía con número pegado y no teníamos `numero`, separarlo
  if (calle && !numero) {
    const sep = separarCalleYNumero(calle);
    calle = sep.calle;
    numero = sep.numero;
  }

  // 4. Parsear `dirSinCp` por comas si faltan calle, número o colonia
  if (!calle || !numero || !colonia) {
    const segmentos = dirSinCp
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !esSegmentoCiudadOEstado(s));

    if (segmentos.length > 0) {
      // Primer segmento suele ser Calle (o Calle + Número)
      if (!calle) {
        const sep0 = separarCalleYNumero(segmentos[0]);
        calle = sep0.calle;
        if (!numero && sep0.numero) {
          numero = sep0.numero;
        }
      }

      // Revisar segmentos restantes para Número y Colonia
      for (let i = 1; i < segmentos.length; i++) {
        const seg = segmentos[i];
        if (!numero && esSegmentoNumeroCasa(seg)) {
          numero = limpiarNumeroCasa(seg);
        } else if (!colonia) {
          const colLimpia = limpiarPrefijoColonia(seg);
          if (colLimpia && normalizarTextoPlano(colLimpia) !== normalizarTextoPlano(calle)) {
            colonia = colLimpia;
          }
        }
      }
    }
  }

  // Limpieza final de calle (quitar colonia si se coló al final, quitar comas sueltas)
  calle = calle
    .replace(/^[-,.\s#]+|[-,.\s]+$/g, '')
    .replace(/^(?:DIRECCION NO ENCONTRADA|NO ENCONTRADA|SIN DIRECCION)$/i, '')
    .replace(/(?<=[A-Z])0(?=[A-Z]|$)/g, 'O')
    .trim();

  // Si lo que quedó en `calle` es solo un número o S/N, pasarlo a `numero` y dejar `calle` vacía
  if (calle && !esNombreCalleValido(calle)) {
    if (!numero && esSegmentoNumeroCasa(calle)) {
      numero = limpiarNumeroCasa(calle);
    }
    calle = '';
  }

  if (colonia && /^SIN COLONIA$/i.test(colonia)) {
    colonia = '';
  }

  return {
    calle,
    numero,
    colonia,
    codigoPostal,
    referencias: refsPartes.join(' / ').trim(),
    calleNormalizada: esNombreCalleValido(calle) ? normalizarCalleKey(calle) : ''
  };
}

/**
 * Compara exclusivamente por el nombre real de la calle del paciente
 * (sin coincidir con referencias ni colonias).
 */
export function coincideCalleExclusiva(p: any, queryCalle: string): boolean {
  const qNorm = normalizarCalleKey(queryCalle);
  if (!qNorm) return true;
  const info = descomponerDireccion(p);
  if (!info.calleNormalizada) return false;
  if (info.calleNormalizada === qNorm) return true;
  if (info.calleNormalizada.includes(qNorm)) return true;
  const tokens = qNorm.split(' ').filter(t => t.length > 1);
  if (tokens.length > 1 && tokens.every(tok => info.calleNormalizada.includes(tok))) {
    return true;
  }
  return false;
}

/**
 * Orden numérico amigable para números de casa (ej. 102 antes que 1004).
 */
export function compararNumeroCasa(a: string, b: string): number {
  const na = parseInt((a || '').replace(/\D/g, ''), 10);
  const nb = parseInt((b || '').replace(/\D/g, ''), 10);
  if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
  return (a || '').localeCompare(b || '');
}
