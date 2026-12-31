import { createHash, randomBytes } from 'node:crypto';

const BYTES_DEL_IDENTIFICADOR = 32;

export function crearIdentificador(): string {
  return randomBytes(BYTES_DEL_IDENTIFICADOR).toString('base64url');
}

export function resumirIdentificador(identificador: string): string {
  return createHash('sha256').update(identificador).digest('hex');
}
