import { randomInt } from 'node:crypto';

const CARACTERES = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LARGO = 12;
const GRUPOS_DE_CUATRO = /.{4}(?!$)/g;

export function crearCodigoDeRecuperacion(): string {
  return Array.from({ length: LARGO }, () => CARACTERES.charAt(randomInt(CARACTERES.length))).join(
    '',
  );
}

export function presentarCodigoDeRecuperacion(codigo: string): string {
  return codigo.replaceAll(GRUPOS_DE_CUATRO, '$&-');
}
