import { concurrently } from 'concurrently';
import { afterEach, beforeEach, expect, it, type MockInstance, vi } from 'vitest';

import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { vigilarDesarrollo } from './vigilar-desarrollo.ts';

vi.mock(import('concurrently'));

let escribir: MockInstance<typeof process.stdout.write>;
const alRecibirSenial = new Map<string | symbol, () => void>();

beforeEach(() => {
  escribir = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  vi.spyOn(process, 'once').mockImplementation((senial, avisar) => {
    alRecibirSenial.set(senial, avisar);
    return process;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
});

function simularPartes(terminar: () => Promise<never[]>) {
  vi.mocked(concurrently, { partial: true }).mockImplementation(() => ({ result: terminar() }));
}

it('pone en marcha las cuatro partes, y si cae una caen todas', async () => {
  simularPartes(() => Promise.resolve([]));
  await vigilarDesarrollo();

  const [partes, opciones] = vi.mocked(concurrently).mock.lastCall ?? [];
  expect(partes).toMatchObject(['contratos', 'api-tsc', 'api', 'web'].map((name) => ({ name })));
  expect(opciones?.killOthersOn).toEqual(['failure', 'success']);
});

it.each(['SIGINT', 'SIGTERM'])('pararlo con %s no es un error', async (senial) => {
  simularPartes(() => {
    alRecibirSenial.get(senial)?.();
    return Promise.reject(new Error('cortadas'));
  });
  await vigilarDesarrollo();

  expect(escribir).toHaveBeenLastCalledWith(
    expect.stringContaining('La base de datos sigue en marcha'),
  );
});

it('si una parte se cierra sola, lo dice', async () => {
  simularPartes(() => Promise.reject(new Error('ha caído')));

  await expect(vigilarDesarrollo()).rejects.toThrow(RequisitoIncumplido);
});
