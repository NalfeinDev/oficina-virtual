import { expect, it } from 'vitest';

import { dibujarQr } from './dibujar-qr';

const DIRECCION = 'otpauth://totp/localhost:vera%40ejemplo.test?issuer=localhost&secret=ABCDEFGH';

it('deja libre el borde, que el móvil necesita para leerlo', () => {
  const { lado, trazo } = dibujarQr(DIRECCION);
  const puntos = [...trazo.matchAll(/M(\d+) (\d+)/g)].flatMap(([, x, y]) => [Number(x), Number(y)]);

  expect(Math.min(...puntos)).toBe(2);
  expect(Math.max(...puntos)).toBe(lado - 3);
});

it('cada dirección tiene su dibujo', () => {
  expect(dibujarQr(DIRECCION).trazo).not.toBe(dibujarQr(`${DIRECCION}J`).trazo);
});
