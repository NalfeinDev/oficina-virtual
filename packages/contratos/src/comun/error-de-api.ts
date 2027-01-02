import { z } from 'zod';

export const CODIGOS_DE_ERROR = [
  'DATOS_NO_VALIDOS',
  'PETICION_NO_VALIDA',
  'PETICION_DEMASIADO_GRANDE',
  'SIN_SESION',
  'SESION_CERRADA',
  'ORIGEN_NO_PERMITIDO',
  'RUTA_NO_ENCONTRADA',
  'DEMASIADAS_PETICIONES',
  'CREDENCIALES_NO_VALIDAS',
  'CODIGO_NO_VALIDO',
  'CODIGO_YA_USADO',
  'PASO_CADUCADO',
  'ENLACE_NO_VALIDO',
  'ALTA_CADUCADA',
  'HAY_QUE_CAMBIAR_LA_CONTRASENA',
  'HAY_QUE_IDENTIFICARSE',
  'IDENTIFICACION_NO_VALIDA',
  'CAMBIO_CADUCADO',
  'NO_ENCONTRADO',
  'DEMASIADAS_TAREAS',
  'DEMASIADOS_INTENTOS',
  'SERVICIO_OCUPADO',
  'ERROR_INTERNO',
] as const;

export const esquemaErrorDeApi = z.strictObject({
  codigo: z.enum(CODIGOS_DE_ERROR),
  mensaje: z.string().min(1),
  peticionId: z.uuid(),
  campos: z.record(z.string(), z.array(z.string())).optional(),
  esperaEnSegundos: z.int().positive().optional(),
});

export type CodigoDeError = (typeof CODIGOS_DE_ERROR)[number];
export type RespuestaDeError = z.infer<typeof esquemaErrorDeApi>;
export type CamposConError = NonNullable<RespuestaDeError['campos']>;
