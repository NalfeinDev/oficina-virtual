import type { NestExpressApplication } from '@nestjs/platform-express';
import type { RequestHandler } from 'express';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import type { Logger as Registro } from 'pino';
import { z } from 'zod';

import { ENTORNO } from './configuracion/configuracion.module.js';
import type { Entorno } from './configuracion/entorno.js';
import { registrarPeticiones } from './infraestructura/registros/registrar-peticiones.js';
import { REGISTRO } from './infraestructura/registros/registro.js';

const TAMANO_MAXIMO_DEL_CUERPO = '32kb';

export const OPCIONES_DE_LA_APLICACION = {
  bodyParser: false,
  bufferLogs: true,
};

const cabecerasDeSeguridad = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
  },
});

const noGuardarNiIndexar: RequestHandler = (_peticion, respuesta, siguiente) => {
  respuesta.setHeader('Cache-Control', 'no-store');
  respuesta.setHeader('X-Robots-Tag', 'noindex, nofollow');
  siguiente();
};

function fingirLaIp(ip: string): RequestHandler {
  return (peticion, _respuesta, siguiente) => {
    Object.defineProperty(peticion, 'ip', { value: ip });
    siguiente();
  };
}

export function configurarAplicacion(aplicacion: NestExpressApplication): void {
  const { PROXIES_DE_CONFIANZA, IP_DE_PRUEBA } = aplicacion.get<Entorno>(ENTORNO);
  z.config(z.locales.es());
  aplicacion.useLogger(aplicacion.get(Logger));
  aplicacion.set('trust proxy', PROXIES_DE_CONFIANZA);
  if (IP_DE_PRUEBA) aplicacion.use(fingirLaIp(IP_DE_PRUEBA));
  aplicacion.use(registrarPeticiones(aplicacion.get<Registro>(REGISTRO)));
  aplicacion.use(cabecerasDeSeguridad, noGuardarNiIndexar);
  aplicacion.useBodyParser('json', { limit: TAMANO_MAXIMO_DEL_CUERPO });
  aplicacion.setGlobalPrefix('api');
}
