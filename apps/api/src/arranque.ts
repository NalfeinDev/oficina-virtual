import { type INestApplication, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module.js';
import { ErrorDeEntorno, leerEntorno } from './configuracion/entorno.js';
import { configurarAplicacion } from './configurar-aplicacion.js';

export async function arrancar(
  variables: Record<string, string | undefined>,
): Promise<INestApplication | undefined> {
  try {
    const { DIRECCION, PUERTO } = leerEntorno(variables);
    const aplicacion = await NestFactory.create(AppModule);
    configurarAplicacion(aplicacion);
    await aplicacion.listen(PUERTO, DIRECCION);
    return aplicacion;
  } catch (error) {
    if (!(error instanceof ErrorDeEntorno)) throw error;
    new Logger('Arranque').error(error.message);
    process.exitCode = 1;
    return undefined;
  }
}
