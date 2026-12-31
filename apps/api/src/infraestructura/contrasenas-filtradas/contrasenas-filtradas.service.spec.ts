import { createHash } from 'node:crypto';

import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from './contrasenas-filtradas.service.js';

const CONTRASENA = 'una frase inventada para esto';
const HUELLA = createHash('sha1').update(CONTRASENA).digest('hex').toUpperCase();
const OTRA_LINEA = `${'0'.repeat(35)}:7`;

const servicio = new ContrasenasFiltradasService();
const pedir = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', pedir);
  Logger.overrideLogger(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
  pedir.mockReset();
});

const responder = (cuerpo: string, status = 200) =>
  pedir.mockResolvedValue(new Response(cuerpo, { status }));

it('solo envía los 5 primeros caracteres de la huella', async () => {
  responder(OTRA_LINEA);

  await servicio.estaFiltrada(CONTRASENA);

  expect(pedir).toHaveBeenCalledOnce();
  const [direccion, opciones] = pedir.mock.calls[0] ?? [];
  expect(direccion).toBe(`https://api.pwnedpasswords.com/range/${HUELLA.slice(0, 5)}`);
  expect(JSON.stringify(opciones)).not.toContain(HUELLA.slice(5));
});

it.each([
  ['aparece', `${OTRA_LINEA}\r\n${HUELLA.slice(5)}:3\r\n`, true],
  ['no aparece', OTRA_LINEA, false],
  ['es una línea de relleno', `${HUELLA.slice(5)}:0`, false],
])('la contraseña %s', async (_caso, cuerpo, filtrada) => {
  responder(cuerpo);

  expect(await servicio.estaFiltrada(CONTRASENA)).toBe(filtrada);
});

it.each(['Contraseña12345', 'passwordpassword'])(
  '«%s» se rechaza con la lista propia, sin preguntar a nadie',
  async (comun) => {
    expect(await servicio.estaFiltrada(comun)).toBe(true);
    expect(pedir).not.toHaveBeenCalled();
  },
);

it('si el servicio falla o no responde, decide la lista propia', async () => {
  responder('', 503);
  expect(await servicio.estaFiltrada(CONTRASENA)).toBe(false);

  pedir.mockRejectedValue(new TypeError('sin red'));
  expect(await servicio.estaFiltrada(CONTRASENA)).toBe(false);
  expect(await servicio.estaFiltrada('qwertyuiopasdfgh')).toBe(true);
});
