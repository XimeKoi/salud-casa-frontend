// src/app/utils/excel-exporter.util.ts

import * as XLSX from 'xlsx';
import { escapeHtml, sanitizarCeldaExcel } from './security.util';

declare const Toastify: any;

let excelToastCounter = 0;

/**
 * Muestra una notificación Toastify con diseño institucional cuando se descarga un Excel
 */
export function mostrarToastExcel(nombreArchivo: string, totalRegistros: number): void {
  if (typeof Toastify === 'undefined') return;

  const toastId = ++excelToastCounter;
  const duracion = 4000;

  Toastify({
    text: '¡Archivo Excel Descargado!',
    duration: duracion,
    close: false,
    gravity: 'top',
    position: 'right',
    style: {
      background: '#ffffff',
      color: '#0F172A',
      borderRadius: '16px',
      padding: '0',
      boxShadow: '0 12px 36px rgba(15, 23, 42, 0.18)',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      borderLeft: '5px solid #059669',
      overflow: 'hidden',
      minWidth: '340px',
      maxWidth: '460px',
      zIndex: '999999'
    },
    className: `custom-toast-excel toast-excel-${toastId}`
  }).showToast();

  setTimeout(() => {
    const toastElement = document.querySelector(`.custom-toast-excel.toast-excel-${toastId}`) as HTMLElement;
    if (toastElement) {
      toastElement.innerHTML = `
        <div style="display: flex; align-items: stretch; min-height: 72px;">
          <div style="background: #ECFDF5; padding: 18px 16px; display: flex; align-items: center; justify-content: center; min-width: 60px; flex-shrink: 0;">
            <i class="fas fa-file-excel" style="font-size: 26px; color: #059669;"></i>
          </div>
          <div style="padding: 14px 18px 14px 14px; flex: 1; display: flex; flex-direction: column; justify-content: center;">
            <div style="font-weight: 800; font-size: 14.5px; color: #0F172A; margin-bottom: 3px; line-height: 1.2;">
              ¡Reporte Excel Descargado!
            </div>
            <div style="font-size: 12.5px; color: #475569; line-height: 1.35;">
              <strong>${escapeHtml(nombreArchivo)}</strong> (${totalRegistros} registros con columnas y filas auto-ajustadas).
            </div>
          </div>
          <button onclick="this.closest('.custom-toast-excel').remove()" style="background: none; border: none; color: #94A3B8; cursor: pointer; padding: 8px 14px; font-size: 15px; flex-shrink: 0;">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `;
    }
  }, 60);
}

export interface HojaExcel {
  nombre: string;
  datos: Record<string, any>[];
}

function mostrarAlertaSinDatos(): void {
  if (typeof Toastify !== 'undefined') {
    Toastify({
      text: '⚠️ No hay registros disponibles para exportar en este momento.',
      duration: 3000,
      gravity: 'top',
      position: 'right',
      style: {
        background: '#FFFBEB',
        color: '#92400E',
        borderLeft: '5px solid #D97706',
        borderRadius: '12px',
        fontWeight: '700',
        padding: '14px 18px'
      }
    }).showToast();
  }
}

function construirHojaProfesional(datos: Record<string, any>[]): { ws: XLSX.WorkSheet; totalFilas: number } {
  const datosLimpios: Record<string, any>[] = datos.map((fila) => {
    const nuevaFila: Record<string, any> = {};
    Object.keys(fila).forEach((llave) => {
      const llaveLimpia = llave.replace(/^"+|"+$/g, '').trim();
      let valor = fila[llave];
      if (valor === null || valor === undefined) {
        valor = '';
      } else if (typeof valor === 'string') {
        valor = valor
          .replace(/^"+|"+$/g, '')
          .replace(/\r?\n+/g, ' • ')
          .replace(/\s{2,}/g, ' ')
          .trim();
      }
      nuevaFila[llaveLimpia] = sanitizarCeldaExcel(valor);
    });
    return nuevaFila;
  });

  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(datosLimpios);
  const columnas = Object.keys(datosLimpios[0]);
  ws['!cols'] = columnas.map((col) => {
    const largoHeader = col.length;
    const largoMaximoCelda = datosLimpios.reduce((max, row) => {
      const texto = row[col] !== null && row[col] !== undefined ? String(row[col]) : '';
      return Math.max(max, texto.length);
    }, 0);
    const anchoCalculado = Math.min(58, Math.max(16, Math.max(largoHeader, largoMaximoCelda) + 7));
    return { wch: anchoCalculado };
  });

  ws['!rows'] = [
    { hpt: 32 },
    ...datosLimpios.map(() => ({ hpt: 24 }))
  ];

  if (columnas.length > 0) {
    const ultimaColLetra = XLSX.utils.encode_col(columnas.length - 1);
    ws['!autofilter'] = { ref: `A1:${ultimaColLetra}${datosLimpios.length + 1}` };
  }

  return { ws, totalFilas: datosLimpios.length };
}

/**
 * Exporta un arreglo de objetos a un archivo Excel (.xlsx) real con:
 * - Columnas separadas nativamente y ancho auto-ajustado (sin encimarse)
 * - Filas con altura espaciosa (sin amontonarse)
 * - Filtro automático en cabeceras
 * - Notificación Toastify al descargar
 */
export function exportarAExcelProfesional(
  datos: Record<string, any>[],
  nombreBase: string,
  nombreHoja: string = 'Reporte Oficial'
): void {
  if (!datos || datos.length === 0) {
    mostrarAlertaSinDatos();
    return;
  }

  const { ws, totalFilas } = construirHojaProfesional(datos);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  const hojaSegura = (nombreHoja || 'Reporte').substring(0, 31).replace(/[\\/?*[\]]/g, '');
  XLSX.utils.book_append_sheet(wb, ws, hojaSegura);

  const fecha = new Date().toISOString().slice(0, 10);
  const nombreLimpio = nombreBase.replace(/\.(csv|xlsx|xls)$/i, '');
  const nombreArchivoFinal = `${nombreLimpio}_${fecha}.xlsx`;

  XLSX.writeFile(wb, nombreArchivoFinal);
  mostrarToastExcel(nombreArchivoFinal, totalFilas);
}

/**
 * Exporta múltiples hojas a un único libro Excel (.xlsx) profesional.
 */
export function exportarMultiHojaAExcelProfesional(
  hojas: HojaExcel[],
  nombreBase: string
): void {
  const hojasValidas = (hojas || []).filter((h) => Array.isArray(h.datos) && h.datos.length > 0);
  if (hojasValidas.length === 0) {
    mostrarAlertaSinDatos();
    return;
  }

  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  let totalRegistros = 0;

  hojasValidas.forEach((hoja, idx) => {
    const { ws, totalFilas } = construirHojaProfesional(hoja.datos);
    totalRegistros += totalFilas;
    const hojaSegura = (hoja.nombre || `Hoja_${idx + 1}`).substring(0, 31).replace(/[\\/?*[\]]/g, '');
    XLSX.utils.book_append_sheet(wb, ws, hojaSegura);
  });

  const fecha = new Date().toISOString().slice(0, 10);
  const nombreLimpio = nombreBase.replace(/\.(csv|xlsx|xls)$/i, '');
  const nombreArchivoFinal = `${nombreLimpio}_${fecha}.xlsx`;

  XLSX.writeFile(wb, nombreArchivoFinal);
  mostrarToastExcel(nombreArchivoFinal, totalRegistros);
}
