import { describe, expect, it } from 'vitest';

import {
  buscarComentariosProhibidos,
  comprobarComentarios,
  seRevisa,
} from './comentarios-prohibidos.ts';

const SHA = '3d3c42e5aac5ba805825da76410c181273ba90b1';

function buscarLineas(archivo: string, contenido: string): number[] {
  return buscarComentariosProhibidos(archivo, contenido).map(({ linea }) => linea);
}

const TIEMPO_PARA_TODO_EL_REPOSITORIO = 30_000;

describe('comentarios prohibidos', () => {
  it('dice la línea y el texto', () => {
    expect(buscarComentariosProhibidos('a.ts', 'const a = 1;\n// suma\nconst b = a;')).toEqual([
      { linea: 2, texto: '// suma' },
    ]);
  });

  it('los da en el orden en que aparecen', () => {
    expect(buscarLineas('a.ts', '// a\nconst a = 1; // b\n// c')).toEqual([1, 2, 3]);
  });

  it.each([
    ['al final de la línea', 'a.ts', 'const a = 1; // uno'],
    ['de bloque', 'a.ts', 'const a = /* uno */ 1;'],
    ['de documentación', 'a.ts', '/** Suma. */\nfunction sumar() {}'],
    ['al final del archivo', 'a.ts', 'const a = 1;\n// fin'],
    ['entre propiedades', 'a.ts', 'const a = {\n  // uno\n  b: 1,\n};'],
    ['dentro de una plantilla', 'a.ts', 'const a = `${/* uno */ 1}`;'],
    ['en JSX', 'a.tsx', 'const a = <p>{/* uno */}</p>;'],
    ['entre atributos de JSX', 'a.tsx', 'const a = (\n  <p\n    // uno\n    id="a"\n  />\n);'],
    ['de JavaScript', 'a.js', '// uno'],
    ['en JSON', 'tsconfig.json', '{\n  // uno\n  "a": 1\n}'],
    ['en CSS', 'a.css', 'a {\n  /* uno */\n}'],
    ['en SQL', 'a.sql', 'SELECT 1; -- uno'],
    ['de bloque en SQL', 'a.sql', '/* uno */ SELECT 1;'],
    ['en HTML', 'a.html', '<p></p><!-- uno -->'],
    ['en YAML', 'compose.yaml', 'a: 1 # uno'],
    ['en YAML tras un apóstrofo', 'a.yml', "a: l'hora # it's"],
    ['en CSS, aunque no se cierre', 'a.css', 'a {}\n/* uno'],
    ['en YAML tras unas comillas escapadas', 'a.yaml', String.raw`a: "b \" # c" # uno`],
    ['en YAML tras un texto de varias líneas', 'a.yaml', 'a: "b\n  c" # uno'],
    ['en .gitignore con sangría', '.gitignore', 'dist\n  # uno'],
    ['en un Dockerfile', 'Dockerfile', '# uno\nFROM alpine'],
    ['en .gitignore', '.gitignore', '# uno\ndist'],
    ['en un guion sin extensión', '.githooks/pre-commit', '#!/bin/sh\n# uno\necho a'],
  ])('encuentra uno %s', (_caso, archivo, contenido) => {
    expect(buscarLineas(archivo, contenido)).toHaveLength(1);
  });
});

describe('lo que parece un comentario y no lo es', () => {
  it.each([
    ['una URL', 'a.ts', "const a = 'https://ejemplo.es'; const b = `http://${a}//b`;"],
    ['una URL en el texto de JSX', 'a.tsx', 'const a = <p>Mira // y https://ejemplo.es</p>;'],
    ['una expresión regular', 'a.ts', String.raw`const a = /\/\/ \/\*/;`],
    ['una URL en JSON', 'a.json', '{ "a": "https://ejemplo.es" }'],
    ['una URL en YAML', 'a.yaml', 'a: https://ejemplo.es/#b'],
    ['una almohadilla entre comillas', 'a.yaml', 'a: "b # c"'],
    ['una almohadilla dentro de un patrón', '.gitignore', 'dist\ntmp/#copia'],
    ['un color', 'a.css', 'a { color: #fff; background: url("/* a */"); }'],
    ['un guion doble entre comillas', 'a.sql', "SELECT '-- a';"],
    ['un tipo de archivo que no se revisa', 'README.md', '# Título'],
  ])('%s', (_caso, archivo, contenido) => {
    expect(buscarLineas(archivo, contenido)).toEqual([]);
  });
});

describe('excepciones', () => {
  it.each([
    ['TypeScript', 'a.ts', '// @ts-expect-error -- falta el tipo\nconst a = b;'],
    ['referencias de TypeScript', 'a.ts', '/// <reference types="vite/client" />'],
    ['oxlint', 'a.ts', '// oxlint-disable-next-line no-empty-pattern -- lo exige\nconst {} = a;'],
    ['Prettier', 'a.ts', '// prettier-ignore\nconst a = 1;'],
    ['Prettier en YAML', 'a.yaml', '# prettier-ignore\na: 1'],
    ['la primera línea de un guion', 'a.sh', '#!/bin/sh\necho a'],
    ['la primera línea en JavaScript', 'a.js', '#!/usr/bin/env node\nconst a = 1;'],
    ['la versión junto al SHA', '.github/workflows/a.yml', `- uses: a/b@${SHA} # v7.0.1`],
    ['una variable sin valor', '.env.example', '# Genérala con openssl\nCLAVE='],
  ])('permite %s', (_caso, archivo, contenido) => {
    expect(buscarLineas(archivo, contenido)).toEqual([]);
  });

  it.each([
    ['una directiva a mitad del texto', 'a.ts', '// usa @ts-ignore si falla'],
    [
      'un comentario de otro tipo junto a una acción',
      '.github/workflows/a.yml',
      `- uses: a/b@${SHA} # la buena`,
    ],
    ['una versión sin SHA', '.github/workflows/a.yml', '- uses: a/b@v7 # v7.0.1'],
    ['un SHA con versión fuera de GitHub', 'a.yml', `- uses: a/b@${SHA} # v7.0.1`],
    ['una variable que ya trae valor', '.env.example', '# El puerto\nPUERTO=3000'],
    ['una explicación de nada, al final', '.env.example', '# Suelta'],
    ['una explicación demasiado larga', '.env.example', `# ${'a'.repeat(80)}\nCLAVE=`],
  ])('no permite %s', (_caso, archivo, contenido) => {
    expect(buscarLineas(archivo, contenido)).toHaveLength(1);
  });

  it('en .env.example, solo una línea por variable', () => {
    expect(buscarLineas('.env.example', '# Una\n# Otra\nCLAVE=')).toEqual([1, 2]);
  });
});

describe('archivos que se revisan', () => {
  it.each([
    'pnpm-lock.yaml',
    'node_modules/a/index.js',
    'apps/api/dist/main.js',
    'apps/api/prisma/migrations/1_inicial/migration.sql',
  ])('ignora %s', (archivo) => {
    expect(seRevisa(archivo)).toBe(false);
  });

  it.each(['apps/web/src/main.tsx', 'docker/postgres/01-usuarios.sql', '.env.example'])(
    'revisa %s',
    (archivo) => {
      expect(seRevisa(archivo)).toBe(true);
    },
  );

  it(
    'este repositorio cumple la norma',
    async () => {
      expect(await comprobarComentarios()).toEqual({
        codigo: 0,
        salida: 'Sin comentarios fuera de lo permitido.',
      });
    },
    TIEMPO_PARA_TODO_EL_REPOSITORIO,
  );
});
