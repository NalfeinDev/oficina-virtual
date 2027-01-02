import { z } from 'zod';

export const MINIMO_DE_LA_CONTRASENA = 15;
export const MAXIMO_DE_LA_CONTRASENA = 128;

export const esquemaContrasena = z
  .string()
  .normalize('NFC')
  .min(1, 'Escribe tu contraseña.')
  .refine(noEsDemasiadoLarga, `Como mucho, ${MAXIMO_DE_LA_CONTRASENA} caracteres.`);

export const esquemaContrasenaNueva = z
  .string()
  .normalize('NFC')
  .refine(esBastanteLarga, `Al menos, ${MINIMO_DE_LA_CONTRASENA} caracteres.`)
  .refine(noEsDemasiadoLarga, `Como mucho, ${MAXIMO_DE_LA_CONTRASENA} caracteres.`);

function esBastanteLarga(contrasena: string): boolean {
  return contarCaracteres(contrasena) >= MINIMO_DE_LA_CONTRASENA;
}

function noEsDemasiadoLarga(contrasena: string): boolean {
  return contarCaracteres(contrasena) <= MAXIMO_DE_LA_CONTRASENA;
}

export function contarCaracteres(texto: string): number {
  return Array.from(texto.normalize('NFC')).length;
}
