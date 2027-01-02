import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, expect, it, vi } from 'vitest';

import { PAGINAS_DE_CADA_RECORRIDO } from '../../../apps/web/e2e/apoyo/paginas-de-cada-recorrido.ts';
import { RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { leerDependencias } from './dependencias.ts';
import { elegirPruebas } from './elegir-pruebas.ts';
import { listarCambios } from './listar-cambios.ts';
import { elegirLoCambiado } from './pruebas-de-lo-cambiado.ts';

vi.mock(import('./dependencias.ts'), () => ({
  leerDependencias: vi.fn<typeof leerDependencias>(),
}));
vi.mock(import('./listar-cambios.ts'), () => ({ listarCambios: vi.fn<typeof listarCambios>() }));
vi.mock(import('./elegir-pruebas.ts'), () => ({ elegirPruebas: vi.fn<typeof elegirPruebas>() }));

beforeEach(() => {
  vi.mocked(listarCambios).mockResolvedValue(['a.ts']);
  vi.mocked(leerDependencias).mockResolvedValue([]);
});

it('sin saber qué ha cambiado o quién usa a quién, las pasa todas', async () => {
  vi.mocked(listarCambios).mockResolvedValueOnce(undefined);
  expect(await elegirLoCambiado()).toEqual({ integracion: 'todas', recorridos: 'todas' });

  vi.mocked(leerDependencias).mockResolvedValueOnce(undefined);
  expect(await elegirLoCambiado()).toEqual({ integracion: 'todas', recorridos: 'todas' });
});

it('quita de las elegidas las que ya no existen', async () => {
  vi.mocked(elegirPruebas).mockReturnValueOnce({
    integracion: 'todas',
    recorridos: ['e2e/recorridos.spec.ts', 'e2e/borrada.spec.ts'],
  });

  expect(await elegirLoCambiado()).toEqual({
    integracion: 'todas',
    recorridos: ['e2e/recorridos.spec.ts'],
  });
});

it('cada recorrido tiene apuntadas sus páginas, y no sobra ninguno', () => {
  const carpeta = path.join(RAIZ_DEL_REPOSITORIO, 'apps/web/e2e');
  expect(existsSync(carpeta)).toBe(true);
  const recorridos = readdirSync(carpeta).filter((archivo) => archivo.endsWith('.spec.ts'));

  expect(Object.keys(PAGINAS_DE_CADA_RECORRIDO).toSorted()).toEqual(recorridos.toSorted());
});
