import { z } from 'zod';

import { esquemaContrasenaNueva } from './contrasena.js';
import { esquemaSeisCifras } from './segundo-factor.js';

const CARACTERES_MAXIMOS_DEL_NOMBRE = 100;
const SIN_CARACTERES_DE_CONTROL = /^\P{Cc}*$/u;
const CARACTERES_MAXIMOS_DEL_SECRETO = 100;

export const esquemaNombre = z
  .string()
  .normalize('NFC')
  .trim()
  .min(1, 'Escribe un nombre.')
  .max(CARACTERES_MAXIMOS_DEL_NOMBRE, `Como mucho, ${CARACTERES_MAXIMOS_DEL_NOMBRE} caracteres.`)
  .regex(
    SIN_CARACTERES_DE_CONTROL,
    'El nombre lleva algún carácter que no se ve. Escríbelo otra vez.',
  );

export const esquemaSecretoDelEnlace = z
  .string()
  .min(1, 'Falta una parte del enlace. Ábrelo otra vez desde el mensaje.')
  .max(CARACTERES_MAXIMOS_DEL_SECRETO, 'Este enlace no está completo o no es de aquí.');

export const esquemaAbrirAlta = z.strictObject({ secreto: esquemaSecretoDelEnlace });

export const esquemaAltaAbierta = z.strictObject({ nombre: z.string(), correo: z.string() });

export const esquemaElegirContrasena = z.strictObject({ contrasena: esquemaContrasenaNueva });

export const esquemaTerminarAlta = z.strictObject({ codigo: esquemaSeisCifras });

export type AbrirAlta = z.infer<typeof esquemaAbrirAlta>;
export type AltaAbierta = z.infer<typeof esquemaAltaAbierta>;
export type ElegirContrasena = z.infer<typeof esquemaElegirContrasena>;
export type TerminarAlta = z.infer<typeof esquemaTerminarAlta>;
