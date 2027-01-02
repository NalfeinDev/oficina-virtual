import type { Resultado } from '../ejecutar.ts';
import { revisarArchivos } from '../revisar-archivos.ts';
import { esExcepcion } from './excepciones.ts';
import { buscarComentarios } from './lenguajes.ts';
import type { Comentario } from './tipos.ts';

const NO_SE_REVISAN = [
  /(^|\/)pnpm-lock\.yaml$/,
  /(^|\/)(node_modules|dist|dist-desarrollo|dist-pruebas|coverage|generated)\//,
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

export function comprobarComentarios(): Promise<Resultado> {
  return revisarArchivos({
    seRevisa,
    buscar: buscarComentariosProhibidos,
    todoBien: 'Sin comentarios fuera de lo permitido.',
    queHacer: QUE_HACER,
  });
}
