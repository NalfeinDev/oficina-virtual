import { beforeEach, expect, it, vi } from 'vitest';

import { levantarBase } from './base-de-datos.ts';
import { ejecutar } from './ejecutar.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre } from './requisitos.ts';

vi.mock(import('./ejecutar.ts'));
vi.mock(import('./requisitos.ts'));

function simularDocker(contenedor: string, alLevantar = { codigo: 0, salida: '' }) {
  vi.mocked(ejecutar).mockImplementation((_programa, argumentos) =>
    Promise.resolve(argumentos.includes('ps') ? { codigo: 0, salida: contenedor } : alLevantar),
  );
}

beforeEach(() => {
  vi.mocked(comprobarPuertoLibre).mockReset().mockResolvedValue();
});

it('si está parada, mira que su puerto esté libre y la levanta', async () => {
  simularDocker('');
  await levantarBase(5440);

  expect(comprobarPuertoLibre).toHaveBeenCalledWith(expect.objectContaining({ puerto: 5440 }));
  expect(ejecutar).toHaveBeenLastCalledWith('docker', expect.arrayContaining(['up', '--wait']));
});

it('si ya está en marcha, su propio puerto ocupado no es un problema', async () => {
  simularDocker('a1b2c3');
  await levantarBase(5433);

  expect(comprobarPuertoLibre).not.toHaveBeenCalled();
});

it('con el puerto ocupado por otro programa, no llega a levantarla', async () => {
  simularDocker('');
  vi.mocked(comprobarPuertoLibre).mockRejectedValue(new RequisitoIncumplido('Ocupado'));

  await expect(levantarBase(5433)).rejects.toThrow('Ocupado');
  expect(ejecutar).not.toHaveBeenLastCalledWith('docker', expect.arrayContaining(['up']));
});

it('si no arranca, enseña lo que ha dicho Docker', async () => {
  simularDocker('', { codigo: 1, salida: 'imagen no encontrada' });

  await expect(levantarBase(5433)).rejects.toThrow(RequisitoIncumplido);
  await expect(levantarBase(5433)).rejects.toThrow('imagen no encontrada');
});
