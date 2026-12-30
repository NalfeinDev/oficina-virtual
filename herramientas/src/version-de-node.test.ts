import { afterEach, beforeEach, expect, it, type MockInstance, vi } from 'vitest';

import { comprobarVersion } from './version-de-node.js';

let escribir: MockInstance<typeof process.stderr.write>;

beforeEach(() => {
  escribir = vi.spyOn(process.stderr, 'write').mockReturnValue(true);
});
afterEach(() => {
  vi.restoreAllMocks();
  process.exitCode = undefined;
});

it('vale cualquier versión con el mismo primer número', () => {
  comprobarVersion('26.9.1', '26.4.0');

  expect(escribir).not.toHaveBeenCalled();
  expect(process.exitCode).toBeUndefined();
});

it.each(['2.6.0', '24.11.0', '27.0.0'])('con la %s dice cuál hace falta y para', (actual) => {
  comprobarVersion(actual, '26.4.0');

  expect(escribir).toHaveBeenCalledWith(
    expect.stringContaining(`Hace falta Node 26.4.0 y estás usando la ${actual}.`),
  );
  expect(process.exitCode).toBe(1);
});
