import { z } from 'zod';

const CARACTERES_MAXIMOS = 254;
const CORREO = /^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+$/u;

export const esquemaCorreo = z
  .string()
  .normalize('NFC')
  .trim()
  .toLowerCase()
  .min(1, 'Escribe tu correo.')
  .max(CARACTERES_MAXIMOS, 'Es demasiado largo para ser un correo.')
  .regex(CORREO, 'Revisa el correo: no parece completo.');
