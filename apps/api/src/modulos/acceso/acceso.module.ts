import { Module } from '@nestjs/common';

import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AccesoController } from './acceso.controller.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import { EntrarService } from './entrar.service.js';
import { IntentosRepository } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { SesionesRepository } from './sesiones.repository.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Module({
  controllers: [AccesoController],
  providers: [
    AuditoriaRepository,
    ContrasenaNuevaService,
    ContrasenasFiltradasService,
    ContrasenasService,
    EntrarService,
    IntentosRepository,
    IntentosService,
    SesionesRepository,
    SesionesService,
    UsuariasRepository,
  ],
  exports: [SesionesService],
})
export class AccesoModule {}
