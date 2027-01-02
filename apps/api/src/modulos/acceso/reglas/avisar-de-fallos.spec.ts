import { expect, it } from 'vitest';

import { contarFalloAlEntrar, resumirLosPendientes } from './avisar-de-fallos.js';
import type { Recuento } from './contar-intentos.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const HORA = 60 * 60_000;
const VACIO: Recuento = { fallos: 0, siguienteIntentoEn: null, actualizadoEn: INICIO };

function fallarA(horas: number[]) {
  let anterior = VACIO;
  return horas.flatMap((hora) => {
    const { aviso, cuantosFallos, recuento } = contarFalloAlEntrar(
      anterior,
      new Date(INICIO.getTime() + hora * HORA),
    );
    anterior = recuento;
    return aviso ? [{ hora, aviso, cuantosFallos }] : [];
  });
}

const PRIMERO = { hora: 0, aviso: 'varios_fallos', cuantosFallos: 5 };
const CINCO = [0, 0, 0, 0, 0];

it.each([
  ['cuatro no avisan', [0, 0, 0, 0], []],
  ['el quinto avisa enseguida', CINCO, [PRIMERO]],
  ['los demás del mismo día no avisan', [...CINCO, 1, 12, 23.9], [PRIMERO]],
  [
    'si sigue al día siguiente, un resumen con los de en medio',
    [...CINCO, 1, 12, 24, 25],
    [PRIMERO, { hora: 24, aviso: 'siguen_los_fallos', cuantosFallos: 3 }],
  ],
  [
    'y otro al otro día',
    [...CINCO, 12, 24, 36, 48],
    [
      PRIMERO,
      { hora: 24, aviso: 'siguen_los_fallos', cuantosFallos: 2 },
      { hora: 48, aviso: 'siguen_los_fallos', cuantosFallos: 2 },
    ],
  ],
  [
    'uno suelto tras un día tranquilo no borra los que quedaban por contar',
    [...CINCO, ...CINCO, 24.5],
    [PRIMERO, { hora: 24.5, aviso: 'siguen_los_fallos', cuantosFallos: 6 }],
  ],
  ['tras un día entero sin fallos se empieza de nuevo', [...CINCO, 24, 24, 24, 24], [PRIMERO]],
])('%s', (_caso, horas, avisos) => {
  expect(fallarA(horas)).toEqual(avisos);
});

it.each([
  ['sin aviso anterior', 9, null, false],
  ['antes de que pase un día del último', 9, HORA, false],
  ['con cuatro fallos sueltos', 4, 0, false],
  ['cumplido el día, con cinco', 5, 0, true],
])('lo que queda pendiente, %s', (_caso, fallos, faltan, hayQueAvisar) => {
  const siguienteIntentoEn = faltan === null ? null : new Date(INICIO.getTime() + faltan);

  expect(resumirLosPendientes({ ...VACIO, fallos, siguienteIntentoEn }, INICIO)).toEqual(
    hayQueAvisar
      ? {
          fallos: 0,
          siguienteIntentoEn: new Date(INICIO.getTime() + 24 * HORA),
          actualizadoEn: INICIO,
        }
      : undefined,
  );
});
