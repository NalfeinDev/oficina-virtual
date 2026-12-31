import { z } from 'zod';

const SEIS_CIFRAS = /^[0-9]{6}$/;

const CARACTERES_MAXIMOS_AL_ESCRIBIR = 40;
const SEPARADORES = /[\s-]/g;
const CODIGO_DEL_MOVIL_O_DE_RECUPERACION = /^([0-9]{6}|[0-9A-HJKMNP-TV-Z]{12})$/;

export const CODIGOS_DE_RECUPERACION = 10;

export const esquemaSeisCifras = z.string().regex(SEIS_CIFRAS, 'Escribe las 6 cifras del código.');

export const esquemaCodigoDeAcceso = z
  .string()
  .max(CARACTERES_MAXIMOS_AL_ESCRIBIR, 'Es demasiado largo para ser un código.')
  .transform(corregirLoQueSeConfunde)
  .pipe(
    z
      .string()
      .regex(
        CODIGO_DEL_MOVIL_O_DE_RECUPERACION,
        'Escribe las 6 cifras del código, o entero uno de recuperación.',
      ),
  );

export const esquemaSecretoNuevo = z.strictObject({
  secreto: z.string().min(1),
  direccion: z.string().startsWith('otpauth://totp/'),
});

export const esquemaCodigosDeRecuperacion = z.strictObject({
  codigos: z.array(z.string().min(1)).length(CODIGOS_DE_RECUPERACION),
});

export type SecretoNuevo = z.infer<typeof esquemaSecretoNuevo>;
export type CodigosDeRecuperacion = z.infer<typeof esquemaCodigosDeRecuperacion>;

function corregirLoQueSeConfunde(codigo: string): string {
  return codigo
    .replaceAll(SEPARADORES, '')
    .toUpperCase()
    .replaceAll('O', '0')
    .replaceAll(/[IL]/g, '1');
}
