import { afterEach, beforeEach, expect, it, type MockInstance, vi } from 'vitest';

import { contarResultado } from './contar-resultado.ts';

let escribir: MockInstance<typeof process.stdout.write>;

beforeEach(() => {
  escribir = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
});
afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

it.each([
  ['si ha ido bien', 0, undefined],
  ['si ha fallado', 2, 1],
  ['si lo ha cortado una señal', null, 1],
])('%s enseña la salida y termina con el código que toca', (_caso, codigo, final) => {
  contarResultado({ codigo, salida: 'lo que ha dicho' });

  expect(escribir).toHaveBeenCalledExactlyOnceWith('lo que ha dicho\n');
  expect(process.exitCode).toBe(final);
});
