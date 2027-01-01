import { readFileSync } from 'node:fs';

export function leerSiExiste(archivo: string): string | undefined {
  try {
    return readFileSync(archivo, 'utf8');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined;
    throw error;
  }
}
