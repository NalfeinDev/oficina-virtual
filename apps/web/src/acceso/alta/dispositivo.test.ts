import { expect, it } from 'vitest';

import { reconocerDispositivo } from './dispositivo';

it.each([
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/604.1', 5, 'apple'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 5, 'apple'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 0, 'ordenador'],
  ['Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36', 5, 'android'],
  ['Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0', 0, 'ordenador'],
  ['', 0, 'ordenador'],
])('«%s» con %i toques es %s', (userAgent, maxTouchPoints, dispositivo) => {
  expect(reconocerDispositivo({ userAgent, maxTouchPoints })).toBe(dispositivo);
});
