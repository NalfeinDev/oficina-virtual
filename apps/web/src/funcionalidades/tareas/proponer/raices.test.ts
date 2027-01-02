import { expect, it } from 'vitest';

import { sacarRaices, seParecen } from './raices';

it.each([
  ['Las vacunas', 'vacuna'],
  ['leches', 'leche'],
  ['relojes', 'reloj'],
  ['luces', 'luz'],
  ['exámenes', 'examen'],
  ['el pan', 'pan'],
])('«%s» y «%s» son la misma', (una, otra) => {
  expect(sacarRaices(una)).toEqual(sacarRaices(otra));
});

it.each([
  ['falta una letra', 'dentsta'],
  ['sobra una letra', 'denttista'],
  ['una letra por otra', 'dentizta'],
  ['dos letras cambiadas', 'dnetista'],
  ['sobra al final', 'dentistan'],
])('admite una errata: %s', (_, escrita) => {
  expect(seParecen(escrita, 'dentista')).toBe(true);
});

it.each([
  ['dentsia', 'dentista'],
  ['sentista', 'dentista'],
  ['den', 'dentista'],
  ['pasar', 'pagar'],
])('«%s» no es «%s»', (escrita, buena) => {
  expect(seParecen(escrita, buena)).toBe(false);
});
