import { HttpException, HttpStatus } from '@nestjs/common';
import type { CodigoDeError } from '@oficina/contratos/comun/error-de-api';

import { ErrorDeDominio } from './error-de-dominio.js';

const PRIMER_ESTADO_DE_LA_PETICION = 400;
const PRIMER_ESTADO_DEL_SERVIDOR = 500;

const CODIGOS_POR_ESTADO: Partial<Record<number, CodigoDeError>> = {
  [HttpStatus.NOT_FOUND]: 'RUTA_NO_ENCONTRADA',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'PETICION_DEMASIADO_GRANDE',
  [HttpStatus.TOO_MANY_REQUESTS]: 'DEMASIADAS_PETICIONES',
};

export function clasificarError(error: unknown): CodigoDeError {
  if (error instanceof ErrorDeDominio) return error.codigo;

  const estado = leerEstado(error);
  const esCulpaDeLaPeticion =
    estado >= PRIMER_ESTADO_DE_LA_PETICION && estado < PRIMER_ESTADO_DEL_SERVIDOR;
  if (!esCulpaDeLaPeticion) return 'ERROR_INTERNO';
  return CODIGOS_POR_ESTADO[estado] ?? 'PETICION_NO_VALIDA';
}

function leerEstado(error: unknown): number {
  if (error instanceof HttpException) return error.getStatus();
  const vieneDelLectorDelCuerpo =
    error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number';
  return vieneDelLectorDelCuerpo ? Number(error.statusCode) : PRIMER_ESTADO_DEL_SERVIDOR;
}
