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
import { CorreoSaliente } from '../../src/infraestructura/correo-saliente/correo-saliente.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { crearRegistro, REGISTRO } from '../../src/infraestructura/registros/registro.js';
import { SitiosTarea } from '../../src/infraestructura/sitios/sitios.tarea.js';
import { LimpiezaTarea } from '../../src/modulos/acceso/limpieza.tarea.js';
import { LimpiezaDeTareasTarea } from '../../src/modulos/tareas/limpieza-de-tareas.tarea.js';
import { BuzonDePruebas } from './buzon-de-pruebas.js';
import { crearLlavero } from './llavero.js';

export const ORIGEN = 'https://oficina.test';

const ENTORNO_SIN_BASE: Entorno = {
  DIRECCION: '127.0.0.1',
  PUERTO: 3000,
  BD_PUERTO: 1,
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: crearLlavero(1),
  PIMIENTAS: crearLlavero(1),
  CORREO_SALIENTE: {
    servidor: '127.0.0.1',
    puerto: 1,
    conTls: false,
    exigirStartTls: false,
  },
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: ORIGEN,
  PROXIES_DE_CONFIANZA: [],
};

interface Opciones {
  controladores?: Type[];
  entorno?: Partial<Entorno>;
  ahora?: () => Date;
  prisma?: object;
  correo?: CorreoSaliente;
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
  correo = new BuzonDePruebas(),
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
    .useValue({ ahora })
    .overrideProvider(CorreoSaliente)
    .useValue(correo)
    .overrideProvider(LimpiezaTarea)
    .useValue({})
    .overrideProvider(LimpiezaDeTareasTarea)
    .useValue({})
    .overrideProvider(SitiosTarea)
    .useValue({});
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
