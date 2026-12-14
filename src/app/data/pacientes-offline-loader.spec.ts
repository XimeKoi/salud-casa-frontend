import { describe, it, expect } from 'vitest';
import { cargarPacientesOfflinePorId } from './pacientes-offline-loader';
import { descomponerDireccion } from '../utils/direccion.util';

describe('Padrón Offline & Georreferenciación', () => {
  it('carga los 465 pacientes georreferenciados de Jennifer Edith (ID 79)', async () => {
    const lista = await cargarPacientesOfflinePorId(79);
    expect(lista.length).toBe(465);
    const conCoords = lista.filter(p => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)) && Number(p.lat) !== 0);
    expect(conCoords.length).toBe(465);
  });

  it('carga los 499 pacientes georreferenciados de Miriam Aurora (ID 80)', async () => {
    const lista = await cargarPacientesOfflinePorId(80);
    expect(lista.length).toBe(499);
    const conCoords = lista.filter(p => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)) && Number(p.lat) !== 0);
    expect(conCoords.length).toBe(499);
  });

  it('carga los 752 pacientes georreferenciados de Maria de Jesus (ID 81)', async () => {
    const lista = await cargarPacientesOfflinePorId(81);
    expect(lista.length).toBe(752);
    const conCoords = lista.filter(p => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)) && Number(p.lat) !== 0);
    expect(conCoords.length).toBe(752);
  });

  it('descompone direcciones con calle, numero, colonia y referencias', () => {
    const res = descomponerDireccion({
      direccion: 'REAL MADRID, #1108, FRACCIONAMIENTO UNIDAD DEPORTIVA 2, LEON, GUANAJUATO | Refs.: REALES Y JUVENTUS'
    });
    expect(res.calle).toContain('REAL MADRID');
    expect(res.numero).toContain('1108');
    expect(res.referencias).toContain('REALES Y JUVENTUS');
  });
});
