import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { ejecutar, RAIZ_DEL_REPOSITORIO, type Resultado } from '../ejecutar.ts';
import { revisarArchivos } from '../revisar-archivos.ts';
import { buscarEnlacesRotos, type Repositorio } from './enlaces-rotos.ts';

const LISTAR_DOCUMENTOS = ['ls-files', '--cached', '-z', '*.md'];
const IGNORAR_SOLO_LO_DE_GIT = ['--ignore-path', '.gitignore'];

const REPOSITORIO: Repositorio = {
  existe: (archivo) => existsSync(path.join(RAIZ_DEL_REPOSITORIO, archivo)),
  leer: (archivo) => {
    try {
      return readFileSync(path.join(RAIZ_DEL_REPOSITORIO, archivo), 'utf8');
    } catch (error) {
      if (noEsUnArchivo(error)) return undefined;
      throw error;
    }
  },
};

export async function comprobarDocumentos(): Promise<Resultado> {
  const formato = await comprobarFormato();
  const enlaces = await comprobarEnlaces();
  return {
    codigo: formato.codigo === 0 && enlaces.codigo === 0 ? 0 : 1,
    salida: `${formato.salida}\n${enlaces.salida}`,
  };
}

function noEsUnArchivo(error: unknown): boolean {
  return (
    error instanceof Error &&
    'code' in error &&
    (error.code === 'ENOENT' || error.code === 'EISDIR')
  );
}

async function comprobarFormato(): Promise<Resultado> {
  const { codigo, salida } = await ejecutar('git', LISTAR_DOCUMENTOS);
  if (codigo !== 0) return { codigo, salida };
  const documentos = salida.split('\0').filter((archivo) => archivo && REPOSITORIO.existe(archivo));
  if (documentos.length === 0) return { codigo: 0, salida: 'No hay documentos.' };
  const prettier = ['exec', 'prettier', '--check', ...IGNORAR_SOLO_LO_DE_GIT, ...documentos];
  return ejecutar('pnpm', prettier);
}

function comprobarEnlaces(): Promise<Resultado> {
  return revisarArchivos({
    seRevisa: (archivo) => archivo.endsWith('.md'),
    buscar: (archivo, contenido) => buscarEnlacesRotos(archivo, contenido, REPOSITORIO),
    todoBien: 'Los enlaces de los documentos llevan a algún sitio.',
    queHacer: 'Estos enlaces no llevan a ningún sitio: corrige la ruta o el título al que apuntan.',
  });
}
