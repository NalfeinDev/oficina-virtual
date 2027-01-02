import { expect, it } from 'vitest';

import {
  leerColoresDelArranque,
  pintarAntesDeLosEstilos,
  redactarEstiloDelArranque,
} from './preparar-arranque';

const TEMA = `
  --color-pared: #f5ece3;
  --color-superficie: #fffdf9;
  --color-principal: #5b41b8;
  @media (prefers-color-scheme: dark) {
    --color-pared: #2a2f4a;
    --color-superficie: #383a5a;
    --color-principal: #b9a6f7;
  }`;

it('los colores salen del tema, el claro y el oscuro', () => {
  const { claro, oscuro } = leerColoresDelArranque(TEMA);

  expect(claro.pared).toBe('#f5ece3');
  expect(oscuro.pared).toBe('#2a2f4a');
});

it('si el tema pierde un color, lo dice', () => {
  expect(() => leerColoresDelArranque('')).toThrow('Falta --color-pared en tema.css');
});

it('el estilo lleva los dos temas y va en una sola línea', () => {
  const estilo = redactarEstiloDelArranque(TEMA, 'html {\n  margin: 0;\n}');

  expect(estilo).toMatch(
    /^:root\{--arranque-pared:#f5ece3;.*dark\)\{:root\{--arranque-pared:#2a2f4a/,
  );
  expect(estilo).toContain('html { margin: 0; }');
});

it('la hoja de estilos pasa al final del cuerpo, para no retrasar lo primero que se ve', () => {
  const hoja = '<link rel="stylesheet" crossorigin href="/a.css">';
  const html = pintarAntesDeLosEstilos(`<head>${hoja}</head><body><div></div></body>`);

  expect(html).toMatch(/^<head><\/head><body><div><\/div><link rel="stylesheet"/);
});

it('en desarrollo no hay hoja que mover', () => {
  expect(pintarAntesDeLosEstilos('<body></body>')).not.toContain('stylesheet');
});
