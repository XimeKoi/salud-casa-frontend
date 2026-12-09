import { describe, it, expect } from 'vitest';
import { escapeHtml, generarFirmaSesion } from './security.util';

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
});
