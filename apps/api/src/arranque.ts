import { type INestApplication, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module.js';
import { ErrorDeEntorno, leerEntorno } from './configuracion/entorno.js';
import { configurarAplicacion, OPCIONES_DE_LA_APLICACION } from './configurar-aplicacion.js';

export async function arrancar(
  variables: Record<string, string | undefined>,
): Promise<INestApplication | undefined> {
  try {
    const entorno = leerEntorno(variables);
    const aplicacion = await NestFactory.create<NestExpressApplication>(
      AppModule.con(entorno),
      // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment -- Nest declara sus opciones como clase, pero espera un objeto
      OPCIONES_DE_LA_APLICACION,
    );
    configurarAplicacion(aplicacion);
    aplicacion.enableShutdownHooks();
    await aplicacion.listen(entorno.PUERTO, entorno.DIRECCION);
    return aplicacion;
  } catch (error) {
    if (!(error instanceof ErrorDeEntorno)) throw error;
    new Logger('Arranque').error(error.message);
    process.exitCode = 1;
    return undefined;
  }
}
