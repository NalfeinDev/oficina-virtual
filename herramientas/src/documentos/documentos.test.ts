import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ejecutar, RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { comprobarDocumentos } from './comprobar-documentos.ts';
import { buscarEnlacesRotos } from './enlaces-rotos.ts';
import { sonSoloDocumentos } from './solo-documentos.ts';

vi.mock(import('../ejecutar.ts'), () => ({
  RAIZ_DEL_REPOSITORIO: mkdtempSync(path.join(tmpdir(), 'oficina-')),
  ejecutar: vi.fn<typeof ejecutar>(),
}));
afterAll(() => rmSync(RAIZ_DEL_REPOSITORIO, { recursive: true }));

describe('sonSoloDocumentos', () => {
  it.each([
    [['README.md'], true],
    [['README.md', 'imagenes/oficina.png', 'apps/web/notas.md'], true],
    [[], false],
    [['README.md', 'package.json'], false],
    [['apps/web/src/compartido/errores/fallos.ts'], false],
    [['apps/web/src/compartido/ilustraciones/kiro.png'], false],
    [['imagenes/generar.sh'], false],
    [['codigo.ts', 'codigo.md'], false],
  ])('%j: %s', (archivos, esperado) => {
    expect(sonSoloDocumentos(archivos)).toBe(esperado);
  });
});

describe('buscarEnlacesRotos', () => {
  const ARCHIVOS: Record<string, string> = {
    'docs/guia.md': '# Guía\n\n## Qué hace `pnpm dev`, y cómo\n\n## Otra\n\n## Otra\n',
    'imagenes/oficina vacía.png': '',
  };
  const buscar = (contenido: string, documento = 'docs/guia.md') =>
    buscarEnlacesRotos(documento, contenido, {
      existe: (archivo) => archivo in ARCHIVOS || archivo === 'docs',
      leer: (archivo) => ARCHIVOS[archivo],
    }).map(({ linea, texto }) => `${linea}: ${texto}`);

  it.each([
    '[fuera](https://ejemplo.test/a?b=c#d)',
    '[correo](mailto:ayuda@ejemplo.test)',
    '[aquí mismo](#guía)',
    '[título con código](guia.md#qué-hace-pnpm-dev-y-cómo)',
    '[el segundo con ese nombre](./guia.md#otra-1)',
    '![foto](../imagenes/oficina%20vac%C3%ADa.png "La oficina")',
    '<img src="../imagenes/oficina vacía.png" />',
    'un ejemplo: `[no](es-un-enlace.md)`',
    '```\n[tampoco](dentro-de-un-bloque.md)\n```',
  ])('da por bueno %s', (contenido) => {
    expect(buscar(contenido)).toEqual([]);
  });

  it.each([
    ['[a](no-existe.md)', 'no-existe.md'],
    ['[a](guia.md#no-existe)', 'guia.md#no-existe'],
    ['[a](#otra-2)', '#otra-2'],
    ['[a](../docs#no-es-un-archivo)', '../docs#no-es-un-archivo'],
    ['![a](../imagenes/otra.png)', '../imagenes/otra.png'],
    ['<a href="nada.md">', 'nada.md'],
    ['[a](https://)', 'https://'],
    ['[a](%E0%A4%A.md)', '%E0%A4%A.md'],
  ])('avisa de %s', (contenido, enlace) => {
    expect(buscar(contenido)).toEqual([`1: ${enlace}`]);
  });

  it('dice la línea, también después de un bloque de código', () => {
    expect(buscar('```\na\nb\n```\n\n[a](nada.md)')).toEqual(['6: nada.md']);
  });
});

describe('comprobarDocumentos', () => {
  const respuestas = { listar: 0, prettier: 0 };

  beforeEach(() => {
    Object.assign(respuestas, { listar: 0, prettier: 0 });
    vi.mocked(ejecutar).mockImplementation((programa) =>
      Promise.resolve(
        programa === 'git'
          ? { codigo: respuestas.listar, salida: 'LEEME.md\0borrado.md\0' }
          : { codigo: respuestas.prettier, salida: 'formato mirado' },
      ),
    );
    mkdirSync(RAIZ_DEL_REPOSITORIO, { recursive: true });
    writeFileSync(path.join(RAIZ_DEL_REPOSITORIO, 'LEEME.md'), '# Hola\n\n[aquí](#hola)\n');
  });

  it('mira el formato y los enlaces de los que existen', async () => {
    expect(await comprobarDocumentos()).toMatchObject({ codigo: 0 });
    expect(vi.mocked(ejecutar).mock.calls.find(([programa]) => programa === 'pnpm')?.[1]).toEqual([
      'exec',
      'prettier',
      '--check',
      '--ignore-path',
      '.gitignore',
      'LEEME.md',
    ]);
  });

  it('falla si el formato no es el acordado', async () => {
    respuestas.prettier = 1;

    expect(await comprobarDocumentos()).toMatchObject({ codigo: 1 });
  });

  it('falla si hay un enlace roto, y dice cuál', async () => {
    writeFileSync(path.join(RAIZ_DEL_REPOSITORIO, 'LEEME.md'), '[a](nada.md)\n');

    const { codigo, salida } = await comprobarDocumentos();

    expect(codigo).toBe(1);
    expect(salida).toContain('LEEME.md:1: nada.md');
  });

  it('una carpeta no tiene títulos a los que apuntar', async () => {
    writeFileSync(path.join(RAIZ_DEL_REPOSITORIO, 'LEEME.md'), '[a](.)\n\n[b](.#algo)\n');

    const { salida } = await comprobarDocumentos();

    expect(salida).toContain('LEEME.md:3: .#algo');
    expect(salida).not.toContain('LEEME.md:1');
  });

  it('si Git no contesta, no lo da por bueno', async () => {
    respuestas.listar = 128;

    expect(await comprobarDocumentos()).toMatchObject({ codigo: 1 });
  });

  it('sin documentos no hay nada que mirar', async () => {
    rmSync(path.join(RAIZ_DEL_REPOSITORIO, 'LEEME.md'));

    expect(await comprobarDocumentos()).toMatchObject({ codigo: 0 });
  });
});
