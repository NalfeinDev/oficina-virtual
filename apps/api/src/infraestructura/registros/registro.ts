import { type DestinationStream, type Logger, pino, stdTimeFunctions } from 'pino';

import { describirError } from './describir-error.js';

export const REGISTRO = Symbol('REGISTRO');

export function crearRegistro(destino?: DestinationStream): Logger {
  const opciones = {
    base: null,
    timestamp: stdTimeFunctions.isoTime,
    serializers: { err: describirError },
  };
  return destino ? pino(opciones, destino) : pino(opciones);
}
