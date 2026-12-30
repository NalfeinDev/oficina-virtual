import { describe, expect, it } from 'vitest';

import { comprobarDocker } from './docker.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';

describe('comprobarDocker', () => {
  it('dice para qué hace falta y pide abrir Docker Desktop si no responde', async () => {
    await expect(comprobarDocker('buscar secretos', 'false')).rejects.toThrow(
      'hace falta para buscar secretos.\nAbre Docker Desktop',
    );
  });

  it('también si ni siquiera está instalado', async () => {
    await expect(comprobarDocker('lo que sea', 'programa-que-no-existe')).rejects.toThrow(
      RequisitoIncumplido,
    );
  });

  it('no protesta si responde', async () => {
    await expect(comprobarDocker('lo que sea', 'true')).resolves.toBeUndefined();
  });
});
