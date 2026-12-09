import { describe, it, expect } from 'vitest';
import {
  descomponerDireccion,
  normalizarCalleKey,
  compararNumeroCasa
} from './direccion.util';

describe('direccion.util', () => {
  it('normaliza prefijos como "calle zinc" a "ZINC"', () => {
    expect(normalizarCalleKey('calle zinc')).toBe('ZINC');
    expect(normalizarCalleKey('C. ZINC')).toBe('ZINC');
    expect(normalizarCalleKey('Av. Adolfo López Mateos')).toBe('AV ADOLFO LOPEZ MATEOS');
  });

  it('separa calle, numero y colonia sin incluir texto de "| Refs.:"', () => {
    const res = descomponerDireccion({
      direccion: 'CALLE ZINC, #214, COLONIA SAN MIGUEL, LEON, GTO | Refs.: CASA VERDE ZINC'
    });
    expect(res.calleNormalizada).toBe('ZINC');
    expect(res.numero).toBe('214');
    expect(res.colonia.toUpperCase()).toContain('SAN MIGUEL');
    expect(res.referencias.toUpperCase()).toContain('CASA VERDE');
  });

  it('ordena numeros de casa numericamente', () => {
    expect(compararNumeroCasa('12', '104')).toBeLessThan(0);
    expect(compararNumeroCasa('214', '25')).toBeGreaterThan(0);
    expect(compararNumeroCasa('100', '100')).toBe(0);
  });
});
