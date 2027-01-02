import { describe, expect, it } from 'vitest';

import { elegirPruebas, type LoQueSeSabe } from './elegir-pruebas.ts';

const NINGUNA = { integracion: [], recorridos: [] };
const TODAS = { integracion: 'todas', recorridos: 'todas' };
const modulo = (source: string, ...usa: { resolved: string; dynamic: boolean }[]) => ({
  source,
  dependencies: usa,
});
const fija = (resolved: string) => ({ resolved, dynamic: false });
const aparte = (resolved: string) => ({ resolved, dynamic: true });

const SE_SABE: LoQueSeSabe = {
  modulos: [
    modulo('apps/web/src/main.tsx', aparte('apps/web/src/app/PaginaOficina.tsx')),
    modulo('apps/web/src/app/PaginaOficina.tsx'),
    modulo('apps/web/src/pruebas/simular.ts'),
    modulo('apps/web/e2e/panel.spec.ts', fija('apps/web/e2e/apoyo/rotulos.ts')),
    modulo('apps/web/e2e/recorridos-de-alta.spec.ts'),
    modulo('apps/web/e2e/nuevo.spec.ts'),
    modulo('apps/web/e2e/apoyo/rotulos.ts'),
    modulo('apps/web/playwright.config.ts', fija('apps/web/e2e/apoyo/navegador.ts')),
    modulo('apps/web/e2e/apoyo/navegador.ts'),
    modulo('herramientas/src/prisma.ts', fija('herramientas/src/ejecutar.ts')),
    modulo('herramientas/src/ejecutar.ts'),
    modulo('herramientas/src/partes.ts'),
  ],
  paginasDeCadaRecorrido: {
    'panel.spec.ts': ['PaginaOficina'],
    'recorridos-de-alta.spec.ts': ['PaginaAlta'],
  },
};
const elegir = (...cambios: string[]) => elegirPruebas(cambios, SE_SABE);

describe('elegirPruebas', () => {
  it('sin cambios no hace falta ninguna', () => {
    expect(elegir()).toEqual(NINGUNA);
  });

  it.each([
    'README.md',
    'imagenes/oficina.png',
    '.github/workflows/verificar.yml',
    'package.json',
    'apps/web/src/app/App.test.tsx',
    'apps/api/src/arranque.spec.ts',
    'packages/contratos/src/comun/error.test.ts',
    'herramientas/src/partes.ts',
    'apps/web/src/pruebas/simular.ts',
  ])('%s no cambia lo que se ejecuta', (archivo) => {
    expect(elegir(archivo)).toEqual(NINGUNA);
  });

  it.each([
    'pnpm-lock.yaml',
    'compose.yaml',
    'docker/postgres/01-usuarios.sql',
    'packages/contratos/src/acceso/alta.ts',
    'apps/api/src/arranque.ts',
    'apps/api/prisma/schema.prisma',
    'herramientas/src/ejecutar.ts',
    'algo/que/no/se/conoce.txt',
  ])('%s lo cambia todo', (archivo) => {
    expect(elegir(archivo)).toEqual(TODAS);
  });

  it('una prueba cambiada se pasa a sí misma', () => {
    expect(
      elegir('apps/web/e2e/panel.spec.ts', 'apps/api/pruebas/seguridad/entrar.spec.ts'),
    ).toEqual({
      integracion: ['pruebas/seguridad/entrar.spec.ts'],
      recorridos: ['e2e/panel.spec.ts'],
    });
  });

  it('el apoyo de la integración las repite todas, y ningún recorrido', () => {
    expect(elegir('apps/api/pruebas/apoyo/cookies.ts')).toEqual({
      integracion: 'todas',
      recorridos: [],
    });
  });

  it('un apoyo de los recorridos repite los que lo usan', () => {
    expect(elegir('apps/web/e2e/apoyo/rotulos.ts').recorridos).toEqual(['e2e/panel.spec.ts']);
  });

  it.each([
    'apps/web/e2e/apoyo/navegador.ts',
    'apps/web/e2e/capturas-de-movil/entrar-claro.png',
    'apps/web/vite.config.ts',
    'apps/web/src/main.tsx',
    'apps/web/src/estilos/tema.css',
  ])('%s repite todos los recorridos y ninguna de integración', (archivo) => {
    expect(elegir(archivo)).toEqual({ integracion: [], recorridos: 'todas' });
  });

  it('una página repite los que la visitan y los que aún no dicen cuáles visitan', () => {
    expect(elegir('apps/web/src/app/PaginaOficina.tsx').recorridos).toEqual([
      'e2e/nuevo.spec.ts',
      'e2e/panel.spec.ts',
    ]);
  });

  it('con varios cambios se juntan, y basta uno para pasarlos todos', () => {
    expect(
      elegir('apps/web/e2e/panel.spec.ts', 'apps/web/src/app/PaginaOficina.tsx').recorridos,
    ).toEqual(['e2e/nuevo.spec.ts', 'e2e/panel.spec.ts']);
    expect(elegir('apps/web/e2e/panel.spec.ts', 'pnpm-lock.yaml')).toEqual(TODAS);
  });
});
