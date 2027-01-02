import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { EntradaValidadaPipe } from './comun/contratos/entrada-validada.pipe.js';
import { SalidaValidadaInterceptor } from './comun/contratos/salida-validada.interceptor.js';
import { FiltroDeErrores } from './comun/errores/filtro-de-errores.js';
import { RelojModule } from './comun/fechas/reloj.js';
import { LIMITE_GLOBAL } from './comun/guards/limite-de-peticiones.js';
import { OrigenGuard } from './comun/guards/origen.guard.js';
import { ConfiguracionModule } from './configuracion/configuracion.module.js';
import type { Entorno } from './configuracion/entorno.js';
import { CorreoSalienteModule } from './infraestructura/correo-saliente/correo-saliente.module.js';
import { PrismaModule } from './infraestructura/prisma/prisma.module.js';
import { RegistrosModule } from './infraestructura/registros/registros.module.js';
import { SitiosModule } from './infraestructura/sitios/sitios.module.js';
import { AccesoModule } from './modulos/acceso/acceso.module.js';
import { SesionGuard } from './modulos/acceso/guards/sesion.guard.js';
import { ServicioModule } from './modulos/servicio/servicio.module.js';
import { TareasModule } from './modulos/tareas/tareas.module.js';

@Module({
  imports: [
    RegistrosModule,
    RelojModule,
    PrismaModule,
    ThrottlerModule.forRoot(LIMITE_GLOBAL),
    ScheduleModule.forRoot(),
    CorreoSalienteModule,
    SitiosModule,
    AccesoModule,
    ServicioModule,
    TareasModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: OrigenGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SesionGuard },
    { provide: APP_PIPE, useClass: EntradaValidadaPipe },
    { provide: APP_INTERCEPTOR, useClass: SalidaValidadaInterceptor },
    { provide: APP_FILTER, useClass: FiltroDeErrores },
  ],
})
export class AppModule {
  static con(entorno: Entorno): DynamicModule {
    return { module: AppModule, imports: [ConfiguracionModule.con(entorno)] };
  }
}
