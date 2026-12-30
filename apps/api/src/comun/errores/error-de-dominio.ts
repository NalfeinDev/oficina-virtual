import type { CamposConError, CodigoDeError } from '@oficina/contratos/comun/error-de-api';

export class ErrorDeDominio extends Error {
  override readonly name = 'ErrorDeDominio';
  readonly codigo: CodigoDeError;
  readonly campos: CamposConError | undefined;

  constructor(codigo: CodigoDeError, campos?: CamposConError) {
    super(codigo);
    this.codigo = codigo;
    this.campos = campos;
  }
}
