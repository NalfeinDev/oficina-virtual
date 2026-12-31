import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';

import { AppModule } from '../../src/app.module.js';
import { Reloj } from '../../src/comun/fechas/reloj.js';
import type { Entorno } from '../../src/configuracion/entorno.js';
import {
  configurarAplicacion,
  OPCIONES_DE_LA_APLICACION,
} from '../../src/configurar-aplicacion.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { crearRegistro, REGISTRO } from '../../src/infraestructura/registros/registro.js';
import { crearLlavero } from './llavero.js';

export const ORIGEN = 'https://oficina.test';

const ENTORNO_SIN_BASE: Entorno = {
  DIRECCION: '127.0.0.1',
  PUERTO: 3000,
  BD_PUERTO: 1,
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: crearLlavero(1),
  PIMIENTAS: crearLlavero(1),
  ORIGEN_PUBLICO: ORIGEN,
  PROXIES_DE_CONFIANZA: [],
};

interface Opciones {
  controladores?: Type[];
  entorno?: Partial<Entorno>;
  ahora?: () => Date;
  prisma?: object;
}

interface AplicacionDePruebas {
  aplicacion: NestExpressApplication;
  lineas: Record<string, unknown>[];
}

export async function crearAplicacion({
  controladores = [],
  entorno = {},
  ahora = () => new Date(),
  prisma,
}: Opciones = {}): Promise<AplicacionDePruebas> {
  const lineas: Record<string, unknown>[] = [];
  const registro = crearRegistro({ write: (linea) => lineas.push(JSON.parse(linea)) });
  const preparacion = Test.createTestingModule({
    imports: [AppModule.con({ ...ENTORNO_SIN_BASE, ...entorno })],
    controllers: controladores,
  })
    .overrideProvider(REGISTRO)
    .useValue(registro)
    .overrideProvider(Reloj)
    .useValue({ ahora });
  if (prisma) preparacion.overrideProvider(PrismaService).useValue(prisma);
  const modulo = await preparacion.compile();
  const aplicacion = modulo.createNestApplication<NestExpressApplication>(
    // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment -- Nest declara sus opciones como clase, pero espera un objeto
    OPCIONES_DE_LA_APLICACION,
  );
  configurarAplicacion(aplicacion);
  await aplicacion.init();
  return { aplicacion, lineas };
}
