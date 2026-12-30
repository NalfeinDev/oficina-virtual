import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';

import { AppModule } from '../../src/app.module.js';
import {
  configurarAplicacion,
  OPCIONES_DE_LA_APLICACION,
} from '../../src/configurar-aplicacion.js';
import { crearRegistro, REGISTRO } from '../../src/infraestructura/registros/registro.js';

interface AplicacionDePruebas {
  aplicacion: NestExpressApplication;
  lineas: Record<string, unknown>[];
}

export async function crearAplicacion(controllers: Type[] = []): Promise<AplicacionDePruebas> {
  const lineas: Record<string, unknown>[] = [];
  const registro = crearRegistro({ write: (linea) => lineas.push(JSON.parse(linea)) });
  const modulo = await Test.createTestingModule({ imports: [AppModule], controllers })
    .overrideProvider(REGISTRO)
    .useValue(registro)
    .compile();
  const aplicacion = modulo.createNestApplication<NestExpressApplication>(
    // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment -- Nest declara sus opciones como clase, pero espera un objeto
    OPCIONES_DE_LA_APLICACION,
  );
  configurarAplicacion(aplicacion);
  await aplicacion.init();
  return { aplicacion, lineas };
}
