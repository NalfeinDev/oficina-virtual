import { Global, Module } from '@nestjs/common';

import { CorreoPorSmtp } from './correo-por-smtp.js';
import { CorreoSaliente } from './correo-saliente.js';
import { EnviosService } from './envios.service.js';

@Global()
@Module({
  providers: [{ provide: CorreoSaliente, useClass: CorreoPorSmtp }, EnviosService],
  exports: [CorreoSaliente, EnviosService],
})
export class CorreoSalienteModule {}
