import { Global, Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import type { Logger } from 'pino';

import { crearRegistro, REGISTRO } from './registro.js';

@Global()
@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [REGISTRO],
      useFactory: (registro: Logger) => ({ useExisting: true, pinoHttp: { logger: registro } }),
    }),
  ],
  providers: [{ provide: REGISTRO, useFactory: () => crearRegistro() }],
  exports: [REGISTRO],
})
export class RegistrosModule {}
