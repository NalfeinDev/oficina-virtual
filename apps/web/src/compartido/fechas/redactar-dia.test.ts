import { expect, it } from 'vitest';

import { redactarDiaCorto, redactarDiaLargo, redactarParaCuando } from './redactar-dia';

const HOY = '2027-01-02';

it.each([
  ['2027-01-01', 'ayer'],
  ['2027-01-02', 'hoy'],
  ['2027-01-03', 'mañana'],
  ['2026-12-31', 'el jueves'],
  ['2026-12-27', 'el domingo'],
  ['2026-12-26', 'el 26 de diciembre de 2026'],
  ['2027-01-09', 'el 9 de enero'],
])('%s era para «%s»', (dia, texto) => {
  expect(redactarParaCuando(dia, HOY)).toBe(texto);
});

it.each([
  ['2027-01-03', 'Mañana', 'Mañana'],
  ['2027-01-05', 'Martes 5 de enero', 'Mar 5 ene'],
])('%s se titula «%s» y, en corto, «%s»', (dia, largo, corto) => {
  expect(redactarDiaLargo(dia, HOY)).toBe(largo);
  expect(redactarDiaCorto(dia, HOY)).toBe(corto);
});
