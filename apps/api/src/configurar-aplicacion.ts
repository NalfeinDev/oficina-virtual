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

export function configurarAplicacion(aplicacion: NestExpressApplication): void {
  z.config(z.locales.es());
  aplicacion.useLogger(aplicacion.get(Logger));
  aplicacion.set('trust proxy', aplicacion.get<Entorno>(ENTORNO).PROXIES_DE_CONFIANZA);
  aplicacion.use(registrarPeticiones(aplicacion.get<Registro>(REGISTRO)));
  aplicacion.use(cabecerasDeSeguridad, noGuardarNiIndexar);
  aplicacion.useBodyParser('json', { limit: TAMANO_MAXIMO_DEL_CUERPO });
  aplicacion.setGlobalPrefix('api');
}
