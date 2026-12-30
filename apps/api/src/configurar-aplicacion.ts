import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import type { Logger as Registro } from 'pino';
import { z } from 'zod';

import { registrarPeticiones } from './infraestructura/registros/registrar-peticiones.js';
import { REGISTRO } from './infraestructura/registros/registro.js';

const TAMANO_MAXIMO_DEL_CUERPO = '32kb';

export const OPCIONES_DE_LA_APLICACION = {
  bodyParser: false,
  bufferLogs: true,
};

export function configurarAplicacion(aplicacion: NestExpressApplication): void {
  z.config(z.locales.es());
  aplicacion.useLogger(aplicacion.get(Logger));
  aplicacion.use(registrarPeticiones(aplicacion.get<Registro>(REGISTRO)));
  aplicacion.useBodyParser('json', { limit: TAMANO_MAXIMO_DEL_CUERPO });
  aplicacion.setGlobalPrefix('api');
}
