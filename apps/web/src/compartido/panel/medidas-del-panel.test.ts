import { expect, it } from 'vitest';

import tema from '../../estilos/tema.css?raw';
import { calcularHuecoDelPanel, MEDIDAS_DEL_PANEL } from './medidas-del-panel';

it('el tema pinta el panel con las mismas medidas', () => {
  const { anchoParaIrAlLado, anchoDeOrdenador, ancho, enMovil, enOrdenador } = MEDIDAS_DEL_PANEL;

  expect(tema).toContain(`--breakpoint-lateral: ${anchoParaIrAlLado}px;`);
  expect(tema).toContain(`--spacing-ancho-panel: ${ancho}px;`);
  expect(tema).toContain(`--breakpoint-md: ${anchoDeOrdenador}px;`);
  for (const { altoMaximo, parteMaximaDelAlto } of [enMovil, enOrdenador]) {
    expect(tema).toContain(
      `--spacing-alto-panel: min(${altoMaximo}px, ${parteMaximaDelAlto * 100}dvh);`,
    );
  }
});

it.each([
  [900, 900, { derecha: 416, abajo: 0 }],
  [899, 900, { derecha: 0, abajo: 292 }],
  [768, 500, { derecha: 0, abajo: 232 }],
  [767, 900, { derecha: 0, abajo: 328 }],
  [600, 500, { derecha: 0, abajo: 282 }],
])('en %i × %i reserva su sitio', (width, height, hueco) => {
  expect(calcularHuecoDelPanel({ width, height })).toEqual(hueco);
});
