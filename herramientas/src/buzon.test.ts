import { expect, it, vi } from 'vitest';

import { levantarBuzon } from './buzon.ts';
import { ejecutar } from './ejecutar.ts';
import { comprobarPuertoLibre } from './requisitos.ts';

vi.mock(import('./ejecutar.ts'));
vi.mock(import('./requisitos.ts'));

it('mira sus dos puertos y levanta solo el correo', async () => {
  vi.mocked(ejecutar).mockResolvedValue({ codigo: 0, salida: '' });
  await levantarBuzon();

  expect(vi.mocked(comprobarPuertoLibre).mock.calls.map(([{ puerto }]) => puerto)).toEqual([
    1025, 8025,
  ]);
  expect(ejecutar).toHaveBeenLastCalledWith('docker', [
    'compose',
    'up',
    '--detach',
    '--wait',
    'correo',
  ]);
});
