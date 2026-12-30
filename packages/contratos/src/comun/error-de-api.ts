import { z } from 'zod';

export const CODIGOS_DE_ERROR = [
  'DATOS_NO_VALIDOS',
  'PETICION_NO_VALIDA',
  'PETICION_DEMASIADO_GRANDE',
  'SIN_SESION',
  'ORIGEN_NO_PERMITIDO',
  'RUTA_NO_ENCONTRADA',
  'DEMASIADAS_PETICIONES',
  'ERROR_INTERNO',
] as const;

export const esquemaErrorDeApi = z.strictObject({
  codigo: z.enum(CODIGOS_DE_ERROR),
  mensaje: z.string().min(1),
  peticionId: z.uuid(),
  campos: z.record(z.string(), z.array(z.string())).optional(),
});

export type CodigoDeError = (typeof CODIGOS_DE_ERROR)[number];
export type RespuestaDeError = z.infer<typeof esquemaErrorDeApi>;
export type CamposConError = NonNullable<RespuestaDeError['campos']>;
