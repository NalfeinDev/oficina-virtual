import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';
import { esquemaErrorDeApi } from '@oficina/contratos/comun/error-de-api';
import type { Request, Response } from 'express';

import { clasificarError } from './clasificar-error.js';
import { ErrorDeDominio } from './error-de-dominio.js';
import { FICHAS_DE_ERROR } from './fichas-de-error.js';

@Catch()
export class FiltroDeErrores implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const peticion = http.getRequest<Request>();
    const codigo = clasificarError(error);
    const { estado, mensaje } = FICHAS_DE_ERROR[codigo];

    if (codigo === 'ERROR_INTERNO') peticion.log.error({ err: error }, 'Error inesperado');

    const respuesta = esquemaErrorDeApi.parse({
      codigo,
      mensaje,
      peticionId: peticion.id,
      campos: error instanceof ErrorDeDominio ? error.campos : undefined,
    });
    http.getResponse<Response>().status(estado).json(respuesta);
  }
}
