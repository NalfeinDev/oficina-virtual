import { ejecutar } from '../ejecutar.ts';

const SEPARADOR = '\0';

export async function listarCambios(rama = 'main'): Promise<string[] | undefined> {
  const origen = await ejecutar('git', ['merge-base', 'HEAD', rama]);
  if (origen.codigo !== 0) return undefined;

  const [cambiados, nuevos] = await Promise.all([
    ejecutar('git', ['diff', '--name-only', '--no-renames', '-z', origen.salida]),
    ejecutar('git', ['ls-files', '--others', '--exclude-standard', '-z']),
  ]);
  if (cambiados.codigo !== 0 || nuevos.codigo !== 0) return undefined;
  return [...cambiados.salida.split(SEPARADOR), ...nuevos.salida.split(SEPARADOR)].filter(Boolean);
}
