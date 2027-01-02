import { describe, expect, it } from 'vitest';

import {
  contarMinutosHasta,
  esDeMadrugada,
  escribirHora,
  leerElFin,
  leerHoraEscrita,
  listarFines,
  listarHoras,
  ponerArticulo,
  redactarDuracion,
  redactarTramo,
  sumarMinutos,
} from './horas.js';

it.each([
  ['17:00', 60, '18:00'],
  ['22:00', 180, '01:00'],
  ['00:10', -20, '23:50'],
])('%s y %i minutos son las %s', (hora, minutos, despues) => {
  expect(sumarMinutos(hora, minutos)).toBe(despues);
});

it('cuenta los minutos, también pasando la medianoche', () => {
  expect(contarMinutosHasta('17:00', '18:30')).toBe(90);
  expect(contarMinutosHasta('22:00', '01:00')).toBe(180);
  expect(escribirHora(0)).toBe('00:00');
});

it.each([
  ['17', '17:00'],
  ['9', '09:00'],
  ['730', '07:30'],
  ['1730', '17:30'],
  ['17.30', '17:30'],
  ['17h', '17:00'],
  [' 17:05 ', '17:05'],
  ['24:00', undefined],
  ['17:60', undefined],
  ['tarde', undefined],
  ['', undefined],
])('«%s» escrito es %s', (texto, hora) => {
  expect(leerHoraEscrita(texto)).toBe(hora);
});

describe('las listas', () => {
  it('van cada 15 minutos', () => {
    expect(listarHoras()).toHaveLength(96);
    expect(listarHoras().slice(0, 2)).toEqual(['00:00', '00:15']);
  });

  it('las de fin empiezan después del inicio', () => {
    expect(listarFines('23:30', 60)).toEqual(['23:45', '00:00', '00:15', '00:30']);
  });
});

it.each([
  [45, '45 min'],
  [60, '1 h'],
  [90, '1 h 30 min'],
])('%i minutos se dicen «%s»', (minutos, texto) => {
  expect(redactarDuracion(minutos)).toBe(texto);
});

it('el tramo y el artículo', () => {
  expect([redactarTramo('17:00', 60), redactarTramo('17:00', undefined)]).toEqual([
    '17:00 a 18:00',
    '17:00',
  ]);
  expect([ponerArticulo('01:15'), ponerArticulo('13:00')]).toEqual(['la 01:15', 'las 13:00']);
});

it.each([
  ['17:00', '6', '18:00'],
  ['17:00', '5:30', '17:30'],
  ['22:00', '1', '01:00'],
  ['09:00', '1', '13:00'],
  ['09:00', '11', '11:00'],
  ['05:00', '5', '17:00'],
  ['17:00', '18:15', '18:15'],
  ['17:00', 'luego', undefined],
])('si empieza a las %s, un fin «%s» es %s', (inicio, escrito, fin) => {
  expect(leerElFin(inicio, escrito)).toBe(fin);
});

it('de madrugada es de la 1 a las 7', () => {
  expect(['00:30', '01:00', '06:45', '07:00'].map((hora) => esDeMadrugada(hora))).toEqual([
    false,
    true,
    true,
    false,
  ]);
});
