import type { CodigoDeError, RespuestaDeError } from '@oficina/contratos/comun/error-de-api';

type Detalles = Pick<RespuestaDeError, 'campos' | 'esperaEnSegundos'>;

export class ErrorDeDominio extends Error {
  override readonly name = 'ErrorDeDominio';
  readonly codigo: CodigoDeError;
  readonly detalles: Detalles;

  constructor(codigo: CodigoDeError, detalles: Detalles = {}) {
    super(codigo);
    this.codigo = codigo;
    this.detalles = detalles;
  }
}
