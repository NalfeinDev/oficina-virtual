import { expect, it } from 'vitest';

import { ficharSitio } from '../../../pruebas/fabricas/base-de-sitios.js';
import { describirSitio, leerSitio } from './sitio.js';

it.each([
  [ficharSitio('ES', 'Asturias', 'Oviedo'), 'cerca de Oviedo, Asturias'],
  [ficharSitio('ES', 'Andalusia', 'Seville'), 'cerca de Sevilla, Andalucía'],
  [ficharSitio('ES', 'Balearic Islands', 'Ibiza Town'), 'cerca de Ibiza, Islas Baleares'],
  [ficharSitio('ES', 'Madrid', 'Madrid (Centro)'), 'cerca de Madrid'],
  [ficharSitio('ES', 'Galicia'), 'en Galicia'],
  [ficharSitio('ES'), 'en España'],
  [ficharSitio('PT', 'Lisbon', 'Lisboa'), 'cerca de Lisboa, Portugal'],
  [ficharSitio('VE', 'Miranda', 'Valencia'), 'cerca de Valencia, Venezuela'],
  [ficharSitio('NL'), 'en Países Bajos'],
  [ficharSitio('XX'), 'en XX'],
  [ficharSitio('SG', undefined, 'Singapur'), 'cerca de Singapur'],
])('%o es «%s»', (ficha, texto) => {
  const sitio = leerSitio(ficha);

  expect(sitio && describirSitio(sitio)).toBe(`${texto} (aproximado)`);
});

it.each([null, undefined, {}, ficharSitio('nada'), { country: {} }])(
  'sin un país conocido no hay sitio: %o',
  (ficha) => {
    expect(leerSitio(ficha)).toBeUndefined();
  },
);
