import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, beforeEach, expect, it, vi } from 'vitest';

import { ejecutar, RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { comprobarComentarios } from './comentarios-prohibidos.ts';

vi.mock(import('../ejecutar.ts'), () => ({
  RAIZ_DEL_REPOSITORIO: mkdtempSync(path.join(tmpdir(), 'oficina-')),
  ejecutar: vi.fn<typeof ejecutar>(),
}));

const listar = vi.mocked(ejecutar);

beforeEach(() => {
  listar.mockReset();
  writeFileSync(path.join(RAIZ_DEL_REPOSITORIO, 'uno.ts'), 'const a = 1;\n// suma\n');
});
afterAll(() => rmSync(RAIZ_DEL_REPOSITORIO, { recursive: true }));

it('dice en qué archivo y línea está cada comentario, y qué hacer', async () => {
  listar.mockResolvedValue({ codigo: 0, salida: 'uno.ts\0dist/dos.ts\0' });
  const { codigo, salida } = await comprobarComentarios();

  expect(codigo).toBe(1);
  expect(salida).toContain('uno.ts:2: // suma\n\nEl código no lleva comentarios');
  expect(salida).not.toContain('dos.ts');
});

it('se salta un archivo borrado que Git todavía recuerda', async () => {
  listar.mockResolvedValue({ codigo: 0, salida: 'borrado.ts\0' });

  expect((await comprobarComentarios()).codigo).toBe(0);
});

it('si Git falla, no da el código por bueno', async () => {
  listar.mockResolvedValue({ codigo: 128, salida: 'no es un repositorio' });

  expect(await comprobarComentarios()).toEqual({ codigo: 128, salida: 'no es un repositorio' });
});
