import { Module, StandardSchemaSerializerInterceptor } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { ServicioModule } from './modulos/servicio/servicio.module.js';

@Module({
  imports: [ServicioModule],
  // Sin este interceptor, @SerializeOptions({ schema }) no valida nada.
  providers: [{ provide: APP_INTERCEPTOR, useClass: StandardSchemaSerializerInterceptor }],
})
export class AppModule {}
