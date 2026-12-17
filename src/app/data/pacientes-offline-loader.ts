// Cargador dinámico (lazy-chunk) por ID de enfermera para evitar incluir ~20 MB en el bundle inicial

const PACIENTES_OFFLINE_LOADERS: Record<number, () => Promise<any[]>> = {
  7: () => import('./pacientes-yatana').then(m => m.PACIENTES_YATANA_DEFAULT),
  10: () => import('./pacientes-yolanda').then(m => m.PACIENTES_YOLANDA_DEFAULT),
  24: () => import('./pacientes-beatriz-galvan').then(m => m.PACIENTES_BEATRIZ_GALVAN_DEFAULT),
  25: () => import('./pacientes-alejandra-garcia').then(m => m.PACIENTES_ALEJANDRA_GARCIA_DEFAULT),
  26: () => import('./pacientes-jessica-andrade').then(m => m.PACIENTES_JESSICA_ANDRADE_DEFAULT),
  27: () => import('./pacientes-gloria-gonzalez').then(m => m.PACIENTES_GLORIA_GONZALEZ_DEFAULT),
  28: () => import('./pacientes-araceli-hernandez').then(m => m.PACIENTES_ARACELI_HERNANDEZ_DEFAULT),
  29: () => import('./pacientes-claudia-solis').then(m => m.PACIENTES_CLAUDIA_SOLIS_DEFAULT),
  30: () => import('./pacientes-claudia-resendiz').then(m => m.PACIENTES_CLAUDIA_RESENDIZ_DEFAULT),
  31: () => import('./pacientes-brenda-becerra').then(m => m.PACIENTES_BRENDA_BECERRA_DEFAULT),
  32: () => import('./pacientes-maria-becerra').then(m => m.PACIENTES_MARIA_BECERRA_DEFAULT),
  33: () => import('./pacientes-yolanda-torres').then(m => m.PACIENTES_YOLANDA_TORRES_DEFAULT),
  34: () => import('./pacientes-reyna-gomez').then(m => m.PACIENTES_REYNA_GOMEZ_DEFAULT),
  35: () => import('./pacientes-laura-elena').then(m => m.PACIENTES_LAURA_ELENA_DEFAULT),
  36: () => import('./pacientes-daniel-retana').then(m => m.PACIENTES_DANIEL_RETANA_DEFAULT),
  38: () => import('./pacientes-luis').then(m => m.PACIENTES_LUIS_DEFAULT),
  39: () => import('./pacientes-gloria').then(m => m.PACIENTES_GLORIA_DEFAULT),
  40: () => import('./pacientes-juan-lopez').then(m => m.PACIENTES_JUAN_LOPEZ_DEFAULT),
  42: () => import('./pacientes-monica-magallanes').then(m => m.PACIENTES_MONICA_MAGALLANES_DEFAULT),
  43: () => import('./pacientes-ana-gabriela').then(m => m.PACIENTES_ANA_GABRIELA_DEFAULT),
  45: () => import('./pacientes-dulce').then(m => m.PACIENTES_DULCE_DEFAULT),
  46: () => import('./pacientes-beatriz').then(m => m.PACIENTES_BEATRIZ_DEFAULT),
  48: () => import('./pacientes-laura-monjaraz').then(m => m.PACIENTES_LAURA_MONJARAZ_DEFAULT),
  49: () => import('./pacientes-brenda-perez').then(m => m.PACIENTES_BRENDA_PEREZ_DEFAULT),
  50: () => import('./pacientes-rosario-ramirez').then(m => m.PACIENTES_ROSARIO_RAMIREZ_DEFAULT),
  51: () => import('./pacientes-fatima').then(m => m.PACIENTES_FATIMA_DEFAULT),
  52: () => import('./pacientes-marisol').then(m => m.PACIENTES_MARISOL_DEFAULT),
  53: () => import('./pacientes-norma').then(m => m.PACIENTES_NORMA_DEFAULT),
  54: () => import('./pacientes-rosario').then(m => m.PACIENTES_ROSARIO_DEFAULT),
  55: () => import('./pacientes-jaqueline-ledezma').then(m => m.PACIENTES_JAQUELINE_LEDEZMA_DEFAULT),
  56: () => import('./pacientes-josefina').then(m => m.PACIENTES_JOSEFINA_DEFAULT),
  57: () => import('./pacientes-susana').then(m => m.PACIENTES_SUSANA_DEFAULT),
  58: () => import('./pacientes-guillermo').then(m => m.PACIENTES_GUILLERMO_DEFAULT),
  59: () => import('./pacientes-jose-castillo').then(m => m.PACIENTES_JOSE_CASTILLO_DEFAULT),
  60: () => import('./pacientes-brenda-munoz').then(m => m.PACIENTES_BRENDA_MUNOZ_DEFAULT),
  61: () => import('./pacientes-ulises').then(m => m.PACIENTES_ULISES_DEFAULT),
  63: () => import('./pacientes-elvia-andrea').then(m => m.PACIENTES_ELVIA_ANDREA_DEFAULT),
  64: () => import('./pacientes-silvia-martinez').then(m => m.PACIENTES_SILVIA_MARTINEZ_DEFAULT),
  65: () => import('./pacientes-guadalupe-perales').then(m => m.PACIENTES_GUADALUPE_PERALES_DEFAULT),
  66: () => import('./pacientes-cristina-martinez').then(m => m.PACIENTES_CRISTINA_MARTINEZ_DEFAULT),
  67: () => import('./pacientes-carolina-munoz').then(m => m.PACIENTES_CAROLINA_MUNOZ_DEFAULT),
  68: () => import('./pacientes-karina-pedroza').then(m => m.PACIENTES_KARINA_PEDROZA_DEFAULT),
  69: () => import('./pacientes-christian-martinez').then(m => m.PACIENTES_CHRISTIAN_MARTINEZ_DEFAULT),
  70: () => import('./pacientes-mariana-rosas').then(m => m.PACIENTES_MARIANA_ROSAS_DEFAULT),
  71: () => import('./pacientes-soledad-montes').then(m => m.PACIENTES_SOLEDAD_MONTES_DEFAULT),
  72: () => import('./pacientes-maria-milagros').then(m => m.PACIENTES_MARIA_MILAGROS_DEFAULT),
  73: () => import('./pacientes-maria-martinez').then(m => m.PACIENTES_MARIA_MARTINEZ_DEFAULT),
  75: () => import('./pacientes-cecilia-godinez').then(m => m.PACIENTES_CECILIA_GODINEZ_DEFAULT),
  76: () => import('./pacientes-claudia-jimenez').then(m => m.PACIENTES_CLAUDIA_JIMENEZ_DEFAULT),
  77: () => import('./pacientes-xitlali').then(m => m.PACIENTES_XITLALI_DEFAULT),
  78: () => import('./pacientes-adriana-ximena').then(m => m.PACIENTES_ADRIANA_XIMENA_DEFAULT),
  79: () => import('./pacientes-jennifer-edith').then(m => m.PACIENTES_JENNIFER_EDITH_DEFAULT),
  80: () => import('./pacientes-miriam-aurora').then(m => m.PACIENTES_MIRIAM_AURORA_DEFAULT),
  81: () => import('./pacientes-maria-de-jesus').then(m => m.PACIENTES_MARIA_DE_JESUS_DEFAULT)
};

export async function cargarPacientesOfflinePorId(idEnfermera: number): Promise<any[]> {
  const loader = PACIENTES_OFFLINE_LOADERS[Number(idEnfermera)];
  if (!loader) {
    return [];
  }
  try {
    const data = await loader();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function combinarConPacientesAuxiliares(idEnfermera: number, listaBD: any[]): Promise<any[]> {
  const base = Array.isArray(listaBD) ? listaBD : [];
  const local = await cargarPacientesOfflinePorId(idEnfermera);
  if (local.length === 0) {
    return base;
  }

  const auxiliares = local.filter((p: any) => Boolean(p?.zonaAuxiliar));
  if (auxiliares.length === 0) {
    return base;
  }

  const zonaPrincipal = String(local.find((p: any) => !p?.zonaAuxiliar && p?.zonaTrabajo)?.zonaTrabajo || '').trim();
  const idsExistentes = new Set(base.map((p: any) => p?.id).filter((v: any) => v !== undefined && v !== null));
  const normalizadosBD = base.map((p: any) => {
    if (!p?.zonaTrabajo && zonaPrincipal) {
      return { ...p, zonaTrabajo: zonaPrincipal };
    }
    return p;
  });

  const faltantesAux = auxiliares.filter((p: any) => !idsExistentes.has(p?.id));
  if (faltantesAux.length === 0) {
    return normalizadosBD;
  }

  return [...normalizadosBD, ...faltantesAux];
}
