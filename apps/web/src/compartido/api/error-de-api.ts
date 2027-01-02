import type { CodigoDeError, RespuestaDeError } from '@oficina/contratos/comun/error-de-api';

type FalloDeLaConexion = 'SIN_CONEXION' | 'RESPUESTA_FALLIDA' | 'RESPUESTA_INVALIDA';

type DetallesDelError = Partial<Omit<RespuestaDeError, 'codigo'>>;

const CODIGOS_RECHAZADOS = [
  'CODIGO_NO_VALIDO',
  'CODIGO_YA_USADO',
  'IDENTIFICACION_NO_VALIDA',
] as const;

export class ErrorDeApi extends Error {
  override readonly name = 'ErrorDeApi';
  readonly codigo: CodigoDeError | FalloDeLaConexion;
  readonly detalles: DetallesDelError;

  constructor(
    codigo: CodigoDeError | FalloDeLaConexion,
    detalles: DetallesDelError = {},
    opciones?: ErrorOptions,
  ) {
    super(codigo, opciones);
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export function tieneCodigo(error: unknown, codigo: ErrorDeApi['codigo']): boolean {
  return error instanceof ErrorDeApi && error.codigo === codigo;
}

export function esFalloDeConexion(error: unknown): boolean {
  return tieneCodigo(error, 'SIN_CONEXION') || tieneCodigo(error, 'RESPUESTA_FALLIDA');
}

export function haRechazadoElCodigo(error: unknown): boolean {
  return CODIGOS_RECHAZADOS.some((codigo) => tieneCodigo(error, codigo));
}
