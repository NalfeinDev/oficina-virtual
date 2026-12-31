import type { CodigoDeError, RespuestaDeError } from '@oficina/contratos/comun/error-de-api';

type FalloDeLaConexion = 'SIN_CONEXION' | 'RESPUESTA_FALLIDA' | 'RESPUESTA_INVALIDA';

type DetallesDelError = Partial<Omit<RespuestaDeError, 'codigo'>>;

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
