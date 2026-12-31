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
    const detalles = error instanceof ErrorDeDominio ? error.detalles : {};

    if (codigo === 'ERROR_INTERNO') peticion.log.error({ err: error }, 'Error inesperado');

    const cuerpo = esquemaErrorDeApi.parse({
      codigo,
      mensaje,
      peticionId: peticion.id,
      ...detalles,
    });
    const respuesta = http.getResponse<Response>();
    if (detalles.esperaEnSegundos) {
      respuesta.setHeader('Retry-After', String(detalles.esperaEnSegundos));
    }
    respuesta.status(estado).json(cuerpo);
  }
}
