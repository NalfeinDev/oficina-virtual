import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { ejecutar, RAIZ_DEL_REPOSITORIO, type Resultado } from '../ejecutar.ts';
import { esExcepcion } from './excepciones.ts';
import { buscarComentarios } from './lenguajes.ts';
import type { Comentario } from './tipos.ts';

const NO_SE_REVISAN = [
  /(^|\/)pnpm-lock\.yaml$/,
  /(^|\/)(node_modules|dist|dist-desarrollo|coverage|generated)\//,
  /(^|\/)prisma\/migrations\//,
];

const QUE_HACER =
  'El código no lleva comentarios: mejora el nombre o pásalo a la documentación.\n' +
  'Solo valen las directivas, la versión junto al SHA de una acción y, en .env.example,\n' +
  'una línea corta sobre una variable sin valor.';

export function seRevisa(archivo: string): boolean {
  return !NO_SE_REVISAN.some((patron) => patron.test(archivo));
}

export function buscarComentariosProhibidos(archivo: string, contenido: string): Comentario[] {
  return buscarComentarios(archivo, contenido).filter(
    (comentario) => !esExcepcion(archivo, contenido, comentario),
  );
}

export async function comprobarComentarios(): Promise<Resultado> {
  const { codigo, salida } = await ejecutar('git', [
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '-z',
  ]);
  if (codigo !== 0) return { codigo, salida };

  const avisos = salida.split('\0').filter(Boolean).filter(seRevisa).flatMap(revisarArchivo);
  if (avisos.length === 0) return { codigo: 0, salida: 'Sin comentarios fuera de lo permitido.' };
  return { codigo: 1, salida: `${avisos.join('\n')}\n\n${QUE_HACER}` };
}

function revisarArchivo(archivo: string): string[] {
  const ruta = path.join(RAIZ_DEL_REPOSITORIO, archivo);
  if (!existsSync(ruta)) return [];
  return buscarComentariosProhibidos(archivo, readFileSync(ruta, 'utf8')).map(
    ({ linea, texto }) => `${archivo}:${linea}: ${texto.split('\n')[0]}`,
  );
}
