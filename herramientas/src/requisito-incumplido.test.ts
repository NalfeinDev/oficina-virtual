import { afterEach, describe, expect, it, vi } from 'vitest';

import { contarLoQueFalte, RequisitoIncumplido } from './requisito-incumplido.ts';

describe('contarLoQueFalte', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
  });

  it('enseña el mensaje sin traza y termina con error', async () => {
    const escribir = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

    await contarLoQueFalte(() => Promise.reject(new RequisitoIncumplido('Falta algo.\nHaz esto.')));

    expect(escribir).toHaveBeenCalledWith('\n✖ Falta algo.\n  Haz esto.\n\n');
    expect(process.exitCode).toBe(1);
  });

  it('no esconde los errores inesperados', async () => {
    await expect(contarLoQueFalte(() => Promise.reject(new Error('sorpresa')))).rejects.toThrow(
      'sorpresa',
    );
  });
});
