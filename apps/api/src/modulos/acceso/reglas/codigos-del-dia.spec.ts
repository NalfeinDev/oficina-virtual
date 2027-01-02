import { expect, it } from 'vitest';

import { sumarFalloDelDia } from './codigos-del-dia.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const DIA = 24 * 60 * 60_000;
const con = (fallos: number) => ({ fallos, siguienteIntentoEn: null, actualizadoEn: INICIO });
const alCabo = (ms: number) => new Date(INICIO.getTime() + ms);

it.each([
  [0, 1, false],
  [8, 9, false],
  [9, 10, true],
  [10, 11, true],
])('con %i ya hechos lleva %i, y cierra a los diez', (hechos, fallos, hayQueCerrar) => {
  expect(sumarFalloDelDia(con(hechos), alCabo(DIA - 1))).toMatchObject({
    hayQueCerrar,
    recuento: { fallos },
  });
});

it('un intento que no era del código no suma', () => {
  expect(sumarFalloDelDia(con(9), alCabo(1), 0)).toEqual({ hayQueCerrar: false, recuento: con(9) });
  expect(sumarFalloDelDia(con(9), alCabo(DIA), 0).recuento.fallos).toBe(0);
});

it('el día se cuenta desde el primero, y al cumplirse se empieza de nuevo', () => {
  expect(sumarFalloDelDia(con(8), alCabo(DIA - 1)).recuento.actualizadoEn).toEqual(INICIO);
  expect(sumarFalloDelDia(con(9), alCabo(DIA))).toEqual({
    hayQueCerrar: false,
    recuento: { fallos: 1, siguienteIntentoEn: null, actualizadoEn: alCabo(DIA) },
  });
});
