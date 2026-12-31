import { expect, it } from 'vitest';

import { describirDispositivo } from './describir-dispositivo.js';

const WEBKIT = 'AppleWebKit/605.1.15 (KHTML, like Gecko)';

it.each([
  [
    'Safari en iPhone',
    `Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) ${WEBKIT} Version/19.0 Mobile/15E148 Safari/604.1`,
  ],
  [
    'Chrome en iPhone',
    `Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) ${WEBKIT} CriOS/143.0 Mobile/15E148 Safari/604.1`,
  ],
  ['Safari en Mac', `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${WEBKIT} Safari/605.1.15`],
  ['Chrome en Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36'],
  ['Edge en Windows', 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36 Edg/143.0'],
  ['Firefox en Linux', 'Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0'],
  ['Chrome en Android', 'Mozilla/5.0 (Linux; Android 16) Chrome/143.0 Mobile Safari/537.36'],
  ['Linux', 'algo raro (Linux)'],
  ['Dispositivo desconocido', 'curl/8.11.0'],
  ['Dispositivo desconocido', ''],
  ['Dispositivo desconocido', '<script>alert(1)</script>'],
])('reconoce «%s»', (descripcion, navegador) => {
  expect(describirDispositivo(navegador)).toBe(descripcion);
});
