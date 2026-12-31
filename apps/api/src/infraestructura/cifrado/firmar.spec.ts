import { expect, it } from 'vitest';

import { anadirClave, crearLlavero } from '../../../pruebas/apoyo/llavero.js';
import { firmarConPimienta } from './firmar.js';

const antiguas = crearLlavero(1);
const pimientas = anadirClave(antiguas, 2);

it('el mismo texto da siempre lo mismo, y no se reconoce', () => {
  const firma = firmarConPimienta('cuenta', 'vera@ejemplo.test', pimientas);

  expect(firma).toBe(firmarConPimienta('cuenta', 'vera@ejemplo.test', pimientas));
  expect(firma).toMatch(/^[0-9a-f]{64}$/);
});

it('cambia con el propósito, con el texto y con la pimienta', () => {
  const firmas = [
    firmarConPimienta('cuenta', 'a', pimientas),
    firmarConPimienta('ip', 'a', pimientas),
    firmarConPimienta('cuenta', 'b', pimientas),
    firmarConPimienta('cuenta', 'a', crearLlavero(2)),
  ];

  expect(new Set(firmas).size).toBe(4);
});

it('usa la versión más reciente si no se pide otra', () => {
  expect(firmarConPimienta('cuenta', 'a', pimientas, 1)).toBe(
    firmarConPimienta('cuenta', 'a', antiguas),
  );
  expect(firmarConPimienta('cuenta', 'a', pimientas)).not.toBe(
    firmarConPimienta('cuenta', 'a', antiguas),
  );
});

it('sin la versión que hace falta, lo dice', () => {
  expect(() => firmarConPimienta('cuenta', 'a', antiguas, 2)).toThrow(
    'Falta la versión 2 de la pimienta',
  );
});
