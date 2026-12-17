import { describe, it, expect } from 'vitest';
import { escapeHtml, generarFirmaSesion, sanitizarCeldaExcel, esUrlRecursoSegura } from './security.util';

describe('security.util', () => {
  it('escapa caracteres HTML peligrosos para prevenir XSS', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(escapeHtml(null)).toBe('');
  });

  it('genera firmas deterministicas y sensibles a cambios de rol o id', () => {
    const f1 = generarFirmaSesion(7, 'enfermera');
    const f2 = generarFirmaSesion(7, 'enfermera');
    const f3 = generarFirmaSesion(7, 'distrital');
    expect(f1).toBe(f2);
    expect(f1).toHaveLength(8);
    expect(f1).not.toBe(f3);
  });

  it('neutraliza inyeccion de formulas en Excel sin alterar coordenadas negativas', () => {
    expect(sanitizarCeldaExcel('=HYPERLINK("http://evil")')).toBe("'=HYPERLINK(\"http://evil\")");
    expect(sanitizarCeldaExcel('+cmd|calc')).toBe("'+cmd|calc");
    expect(sanitizarCeldaExcel('@SUM(1+1)')).toBe("'@SUM(1+1)");
    expect(sanitizarCeldaExcel('-101.643607')).toBe('-101.643607');
    expect(sanitizarCeldaExcel(-101.643607)).toBe(-101.643607);
  });

  it('valida esquemas seguros para visores y ventanas externas', () => {
    expect(esUrlRecursoSegura('https://wa.me/524771234567')).toBe(true);
    expect(esUrlRecursoSegura('blob:https://app.cuidalia/123')).toBe(true);
    expect(esUrlRecursoSegura('data:application/pdf;base64,JVBERi0=')).toBe(true);
    expect(esUrlRecursoSegura('javascript:alert(1)')).toBe(false);
    expect(esUrlRecursoSegura('data:text/html,<script>alert(1)</script>')).toBe(false);
  });
});
