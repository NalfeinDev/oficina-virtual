import { describe, expect, it, vi } from 'vitest';

import { ejecutar } from '../ejecutar.ts';
import { buscarPaginas, buscarQuienLoUsa, leerDependencias, type Modulo } from './dependencias.ts';

vi.mock(import('../ejecutar.ts'), async (original) => {
  const reales = await original();
  return { ...reales, ejecutar: vi.fn<typeof ejecutar>(reales.ejecutar) };
});

const WEB = 'apps/web/src';
const usa = (source: string, ...fijas: string[]): Modulo => ({
  source,
  dependencies: fijas.map((resolved) => ({ resolved, dynamic: false })),
});
const trae = (source: string, ...aparte: string[]): Modulo => ({
  source,
  dependencies: aparte.map((resolved) => ({ resolved, dynamic: true })),
});

const MODULOS = [
  usa(`${WEB}/main.tsx`, `${WEB}/app/rutas.tsx`),
  trae(`${WEB}/app/rutas.tsx`, `${WEB}/app/PaginaOficina.tsx`, `${WEB}/app/Galeria.tsx`),
  usa(`${WEB}/app/PaginaOficina.tsx`, `${WEB}/oficina/Suelo.tsx`),
  usa(`${WEB}/app/Galeria.tsx`, `${WEB}/app/solo-galeria.ts`),
  usa(`${WEB}/oficina/Suelo.tsx`, `${WEB}/oficina/medidas.ts`),
  usa(`${WEB}/oficina/medidas.ts`, `${WEB}/oficina/Suelo.tsx`),
  usa(`${WEB}/app/rutas.test.tsx`, `${WEB}/pruebas/simular.ts`),
  usa(`${WEB}/pruebas/simular.ts`),
  usa(`${WEB}/app/solo-galeria.ts`),
  usa('apps/web/vite.config.ts', `${WEB}/arranque/preparar.ts`),
  usa(`${WEB}/arranque/preparar.ts`),
];

describe('buscarPaginas', () => {
  it.each([
    ['lo de una página que se carga aparte, solo esa', 'oficina/medidas.ts', ['PaginaOficina']],
    ['lo que va en el programa principal, todas', 'app/rutas.tsx', 'todas'],
    ['lo que se carga aparte sin ser una página, todas', 'app/solo-galeria.ts', 'todas'],
    ['lo que usa la compilación, todas', 'arranque/preparar.ts', 'todas'],
    ['lo que solo usan las unitarias, ninguna', 'pruebas/simular.ts', []],
    ['lo que no se conoce, todas', 'estilos/tema.css', 'todas'],
  ])('%s', (_, archivo, paginas) => {
    expect(buscarPaginas(`${WEB}/${archivo}`, MODULOS)).toEqual(paginas);
  });
});

it('buscarQuienLoUsa sigue la cadena entera, también si da la vuelta', () => {
  expect([...buscarQuienLoUsa(`${WEB}/oficina/medidas.ts`, MODULOS)]).toEqual(
    expect.arrayContaining([`${WEB}/oficina/Suelo.tsx`, `${WEB}/main.tsx`]),
  );
});

describe('leerDependencias', () => {
  it('conoce las de este repositorio y distingue lo que se carga aparte', async () => {
    const modulos = (await leerDependencias()) ?? [];
    const rutas = modulos.find(({ source }) => source === `${WEB}/app/rutas.tsx`);

    expect(rutas?.dependencies).toContainEqual(
      expect.objectContaining({ resolved: `${WEB}/acceso/alta/PaginaAlta.tsx`, dynamic: true }),
    );
    expect(buscarPaginas(`${WEB}/acceso/alta/PaginaAlta.tsx`, modulos)).toEqual(['PaginaAlta']);
    expect(buscarPaginas(`${WEB}/arranque/preparar-arranque.ts`, modulos)).toBe('todas');
  }, 30_000);
});

it('si no se pueden leer los archivos, no se sabe quién usa a quién', async () => {
  vi.mocked(ejecutar).mockResolvedValueOnce({ codigo: 1, salida: 'roto' });

  expect(await leerDependencias()).toBeUndefined();
});
