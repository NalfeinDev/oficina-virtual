import { expect, it } from 'vitest';

import type { Recuento } from './contar-intentos.js';
import { contarFalloDelCodigo } from './fallos-del-codigo.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const MINUTO = 60_000;
const aLosMinutos = (minutos: number) => new Date(INICIO.getTime() + minutos * MINUTO);
const VACIO: Recuento = { fallos: 0, siguienteIntentoEn: null, actualizadoEn: INICIO };

function fallarA(minutos: number[]): boolean[] {
  let anterior = VACIO;
  return minutos.map((minuto) => {
    const { hayQueAvisar, recuento } = contarFalloDelCodigo(anterior, {
      haAgotadoLosLibres: false,
      ahora: aLosMinutos(minuto),
    });
    anterior = recuento;
    return hayQueAvisar;
  });
}

it.each([
  ['un solo fallo no avisa', [0], [false]],
  ['el segundo avisa', [0, 1], [false, true]],
  ['a los 59 minutos todavía cuenta', [0, 59], [false, true]],
  ['a la hora justa se empieza de nuevo', [0, 60], [false, false]],
  ['los siguientes no repiten el aviso', [0, 1, 2, 30, 60], [false, true, false, false, false]],
  ['si sigue, vuelve a avisar a la hora', [0, 1, 40, 61], [false, true, false, true]],
  ['uno suelto mucho después no avisa', [0, 1, 90], [false, true, false]],
])('%s', (_caso, minutos, avisos) => {
  expect(fallarA(minutos)).toEqual(avisos);
});

it('si con ese fallo se agotan los libres, avisa aunque sea el primero, y una vez por hora', () => {
  const primero = contarFalloDelCodigo(VACIO, { haAgotadoLosLibres: true, ahora: INICIO });
  const segundo = contarFalloDelCodigo(primero.recuento, {
    haAgotadoLosLibres: true,
    ahora: aLosMinutos(1),
  });

  expect([primero.hayQueAvisar, segundo.hayQueAvisar]).toEqual([true, false]);
});
