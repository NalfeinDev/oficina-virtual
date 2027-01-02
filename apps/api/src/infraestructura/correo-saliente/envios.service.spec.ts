import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BuzonDePruebas } from '../../../pruebas/apoyo/buzon-de-pruebas.js';
import type { Carta } from './correo-saliente.js';
import { EnviosService } from './envios.service.js';

const CARTA: Carta = {
  para: 'vera@ejemplo.test',
  deParteDe: 'Kiro',
  asunto: 'Hola',
  texto: 'Qué tal',
  html: '<p>Qué tal</p>',
  imagenes: [],
};

vi.mock('node:timers/promises', () => ({ setTimeout: () => Promise.resolve() }));

const apuntarError = vi.fn<() => void>();

let buzon: BuzonDePruebas;
let envios: EnviosService;

beforeEach(() => {
  buzon = new BuzonDePruebas();
  envios = new EnviosService(buzon);
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
  apuntarError.mockReset();
  vi.spyOn(Logger.prototype, 'error').mockImplementation(apuntarError);
});

afterEach(() => vi.restoreAllMocks());

const encargar = async (preparar = () => Promise.resolve(CARTA)) => {
  envios.encargar(preparar);
  await envios.onModuleDestroy();
};

it('envía la carta una vez', async () => {
  await encargar();

  expect(buzon.cartas).toEqual([CARTA]);
});

it('no hace esperar a quien lo encarga', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  vi.spyOn(buzon, 'enviar').mockReturnValue(promise);

  expect(envios.encargar(() => Promise.resolve(CARTA))).toBeUndefined();
  resolve();
  await envios.esperarATodos();
});

it('si falla, lo repite una vez', async () => {
  const enviar = vi.spyOn(buzon, 'enviar').mockRejectedValueOnce(new Error('sin red'));
  await encargar();

  expect(enviar).toHaveBeenCalledTimes(2);
  expect(buzon.cartas).toEqual([CARTA]);
  expect(apuntarError).not.toHaveBeenCalled();
});

it('si vuelve a fallar, lo deja y lo apunta en el registro', async () => {
  const enviar = vi.spyOn(buzon, 'enviar').mockRejectedValue(new Error('sin red'));
  await encargar();

  expect(enviar).toHaveBeenCalledTimes(2);
  expect(apuntarError).toHaveBeenCalledOnce();
});

it('si no se puede ni preparar, no envía nada y lo apunta', async () => {
  await encargar(() => Promise.reject(new Error('sin base')));

  expect(buzon.cartas).toEqual([]);
  expect(apuntarError).toHaveBeenCalledOnce();
});

it('al fallar del todo avisa a quien lo encargó, aunque eso también falle', async () => {
  vi.spyOn(buzon, 'enviar').mockRejectedValue(new Error('sin red'));
  const alFallar = vi.fn<() => Promise<void>>().mockRejectedValue(new Error('sin base'));

  envios.encargar(() => Promise.resolve(CARTA), alFallar);
  await expect(envios.esperarATodos()).resolves.toBeUndefined();

  expect(alFallar).toHaveBeenCalledOnce();
  expect(apuntarError).toHaveBeenCalledTimes(2);
});
