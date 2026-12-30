import { randomUUID } from 'node:crypto';

import type { RequestHandler } from 'express';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';

const RUTA_DESCONOCIDA = '(desconocida)';
const PRIMER_ESTADO_DEL_SERVIDOR = 500;

export function registrarPeticiones(registro: Logger): RequestHandler {
  const middleware = pinoHttp({
    logger: registro,
    wrapSerializers: false,
    quietReqLogger: true,
    quietResLogger: true,
    customAttributeKeys: { reqId: 'peticionId' },
    genReqId: () => randomUUID(),
    customLogLevel: (_peticion, { statusCode }) =>
      statusCode >= PRIMER_ESTADO_DEL_SERVIDOR ? 'error' : 'info',
    customSuccessMessage: () => 'Petición atendida',
    customErrorMessage: () => 'Petición fallida',
    customSuccessObject: (peticion, respuesta, { responseTime }) =>
      resumir(peticion, respuesta.statusCode, responseTime),
    customErrorObject: (peticion, respuesta, _error, { responseTime }) =>
      resumir(peticion, respuesta.statusCode, responseTime),
  });
  return (peticion, respuesta, siguiente) => middleware(peticion, respuesta, siguiente);
}

interface PeticionConRuta {
  method?: string | undefined;
  route?: { path: string };
}

function resumir({ method, route }: PeticionConRuta, estado: number, duracionEnMs: number) {
  return { metodo: method, ruta: route?.path ?? RUTA_DESCONOCIDA, estado, duracionEnMs };
}
