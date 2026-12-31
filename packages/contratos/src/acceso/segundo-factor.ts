import { z } from 'zod';

const SEIS_CIFRAS = /^[0-9]{6}$/;

export const CODIGOS_DE_RECUPERACION = 10;

export const esquemaSeisCifras = z.string().regex(SEIS_CIFRAS, 'Escribe las 6 cifras del código.');

export const esquemaSecretoNuevo = z.strictObject({
  secreto: z.string().min(1),
  direccion: z.string().startsWith('otpauth://totp/'),
});

export const esquemaCodigosDeRecuperacion = z.strictObject({
  codigos: z.array(z.string().min(1)).length(CODIGOS_DE_RECUPERACION),
});

export type SecretoNuevo = z.infer<typeof esquemaSecretoNuevo>;
export type CodigosDeRecuperacion = z.infer<typeof esquemaCodigosDeRecuperacion>;
