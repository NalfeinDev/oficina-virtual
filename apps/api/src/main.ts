import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module.js';
import { ErrorDeEntorno, leerEntorno } from './configuracion/entorno.js';
import { configurarAplicacion } from './configurar-aplicacion.js';

async function arrancar(): Promise<void> {
  const { DIRECCION, PUERTO } = leerEntorno(process.env);
  const aplicacion = await NestFactory.create(AppModule);
  configurarAplicacion(aplicacion);
  await aplicacion.listen(PUERTO, DIRECCION);
}

try {
  await arrancar();
} catch (error) {
  if (!(error instanceof ErrorDeEntorno)) throw error;
  new Logger('Arranque').error(error.message);
  process.exitCode = 1;
}
