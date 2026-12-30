import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';

import { EntradaValidadaPipe } from './comun/contratos/entrada-validada.pipe.js';
import { SalidaValidadaInterceptor } from './comun/contratos/salida-validada.interceptor.js';
import { FiltroDeErrores } from './comun/errores/filtro-de-errores.js';
import { RegistrosModule } from './infraestructura/registros/registros.module.js';
import { ServicioModule } from './modulos/servicio/servicio.module.js';

@Module({
  imports: [RegistrosModule, ServicioModule],
  providers: [
    { provide: APP_PIPE, useClass: EntradaValidadaPipe },
    { provide: APP_INTERCEPTOR, useClass: SalidaValidadaInterceptor },
    { provide: APP_FILTER, useClass: FiltroDeErrores },
  ],
})
export class AppModule {}
