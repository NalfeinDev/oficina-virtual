import path from 'node:path';

import { buscarPorMarcas, type Marcas } from './comentarios-por-marcas.ts';
import { buscarEnTypeScript } from './comentarios-de-typescript.ts';
import type { Comentario } from './tipos.ts';

const CON_ALMOHADILLA: Marcas = {
  deLinea: '#',
  comillas: `"'`,
  dondeEmpieza: 'principio de palabra',
};
const LISTA_DE_PATRONES: Marcas = {
  deLinea: '#',
  comillas: '',
  dondeEmpieza: 'principio de línea',
};
const CSS: Marcas = {
  deBloque: ['/*', '*/'],
  comillas: `"'`,
  dondeEmpieza: 'cualquier sitio',
};
const SQL: Marcas = { ...CSS, deLinea: '--' };
const HTML: Marcas = {
  deBloque: ['<!--', '-->'],
  comillas: '',
  dondeEmpieza: 'cualquier sitio',
};

const EXTENSIONES_DE_TYPESCRIPT = /\.([cm]?[jt]sx?|jsonc?)$/;

const MARCAS_POR_ARCHIVO: readonly (readonly [RegExp, Marcas])[] = [
  [/\.css$/, CSS],
  [/\.sql$/, SQL],
  [/\.html$/, HTML],
  [/\.(ya?ml|sh)$/, CON_ALMOHADILLA],
  [/^\.env(\..+)?$/, CON_ALMOHADILLA],
  [/^(Dockerfile(\..+)?|.+\.Dockerfile)$/, CON_ALMOHADILLA],
  [/^\.(git|docker|prettier)ignore$/, LISTA_DE_PATRONES],
  [/^\.gitattributes$/, LISTA_DE_PATRONES],
];

export function buscarComentarios(archivo: string, contenido: string): Comentario[] {
  const nombre = path.basename(archivo);
  if (EXTENSIONES_DE_TYPESCRIPT.test(nombre)) return buscarEnTypeScript(archivo, contenido);

  const marcas = MARCAS_POR_ARCHIVO.find(([patron]) => patron.test(nombre))?.[1];
  if (marcas) return buscarPorMarcas(contenido, marcas);
  return contenido.startsWith('#!') ? buscarPorMarcas(contenido, CON_ALMOHADILLA) : [];
}
