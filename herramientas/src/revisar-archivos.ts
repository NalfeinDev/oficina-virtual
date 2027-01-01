import path from 'node:path';

import { ejecutar, RAIZ_DEL_REPOSITORIO, type Resultado } from './ejecutar.ts';
import { leerSiExiste } from './leer-si-existe.ts';

interface Hallazgo {
  linea: number;
  texto: string;
}

interface Revision {
  seRevisa: (archivo: string) => boolean;
  buscar: (archivo: string, contenido: string) => Hallazgo[];
  todoBien: string;
  queHacer: string;
}

const LISTAR = ['ls-files', '--cached', '--others', '--exclude-standard', '-z'];

export async function revisarArchivos(revision: Revision): Promise<Resultado> {
  const { codigo, salida } = await ejecutar('git', LISTAR);
  if (codigo !== 0) return { codigo, salida };

  const avisos = salida
    .split('\0')
    .filter(Boolean)
    .filter(revision.seRevisa)
    .flatMap((archivo) => revisarArchivo(archivo, revision));
  if (avisos.length === 0) return { codigo: 0, salida: revision.todoBien };
  return { codigo: 1, salida: `${avisos.join('\n')}\n\n${revision.queHacer}` };
}

function revisarArchivo(archivo: string, { buscar }: Revision): string[] {
  const ruta = path.join(RAIZ_DEL_REPOSITORIO, archivo);
  const contenido = leerSiExiste(ruta);
  if (contenido === undefined) return [];
  return buscar(archivo, contenido).map(
    ({ linea, texto }) => `${archivo}:${linea}: ${texto.split('\n')[0]}`,
  );
}
