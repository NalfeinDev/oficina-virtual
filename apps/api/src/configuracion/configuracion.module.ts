import { type DynamicModule, Module } from '@nestjs/common';

import type { Entorno } from './entorno.js';

export const ENTORNO = Symbol('ENTORNO');

@Module({})
export class ConfiguracionModule {
  static con(entorno: Entorno): DynamicModule {
    return {
      module: ConfiguracionModule,
      global: true,
      providers: [{ provide: ENTORNO, useValue: entorno }],
      exports: [ENTORNO],
    };
  }
}
