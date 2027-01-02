import { expect, it } from 'vitest';

import { sumarPeticion } from './cupo-por-hora.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const HORA = 60 * 60 * 1000;
const FIN = new Date(INICIO.getTime() + HORA);
const con = (fallos: number) => ({ fallos, siguienteIntentoEn: null, actualizadoEn: INICIO });

it.each([
  ['recuperacion_cuenta_origen', 1, null],
  ['recuperacion_cuenta_origen', 2, FIN],
  ['recuperacion_conocido', 2, FIN],
  ['recuperacion_ip', 8, null],
  ['recuperacion_ip', 9, FIN],
] as const)('%s, con %i ya hechas', (tipo, hechas, siguienteIntentoEn) => {
  const ahora = new Date(FIN.getTime() - 1);

  expect(sumarPeticion(tipo, con(hechas), ahora)).toEqual({
    fallos: hechas + 1,
    siguienteIntentoEn,
    actualizadoEn: INICIO,
  });
});

it('al cumplirse la hora se empieza de nuevo', () => {
  expect(sumarPeticion('recuperacion_conocido', con(3), FIN)).toEqual({
    fallos: 1,
    siguienteIntentoEn: null,
    actualizadoEn: FIN,
  });
});

it.each([
  ['las cuatro primeras, seguidas', 3, HORA - 1, 4, false],
  ['desde la quinta, diez minutos entre una y otra', 4, HORA - 1, 5, true],
  ['y así mientras siga', 40, 10 * 60_000, 41, true],
  ['tras una hora tranquila se empieza de nuevo', 40, HORA, 1, false],
])('por cuenta, %s', (_caso, hechas, ms, fallos, hayQueEsperar) => {
  const ahora = new Date(INICIO.getTime() + ms);

  expect(sumarPeticion('recuperacion_cuenta', con(hechas), ahora)).toEqual({
    fallos,
    siguienteIntentoEn: hayQueEsperar ? new Date(ahora.getTime() + 10 * 60_000) : null,
    actualizadoEn: ahora,
  });
});
