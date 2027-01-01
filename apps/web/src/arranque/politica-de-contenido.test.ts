import { expect, it } from 'vitest';

import { redactarPoliticaDeContenido } from './politica-de-contenido';

it('parte de no permitir nada, y el único estilo suelto que entra es el de la huella', () => {
  const politica = redactarPoliticaDeContenido('abc=');

  expect(politica.startsWith("default-src 'none'; ")).toBe(true);
  expect(politica).toContain("style-src 'self' 'sha256-abc='");
  expect(politica).toContain("frame-ancestors 'none'");
  expect(politica).not.toMatch(/unsafe|\*|https?:/);
});
