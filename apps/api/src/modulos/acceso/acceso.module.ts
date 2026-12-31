import { Module } from '@nestjs/common';

import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AccesoController } from './acceso.controller.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { CodigoService } from './codigo.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { DispositivosService } from './dispositivos.service.js';
import { EntrarService } from './entrar.service.js';
import { IntentosRepository } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { PasosRepository } from './pasos.repository.js';
import { PasosService } from './pasos.service.js';
import { SesionesRepository } from './sesiones.repository.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';
import { UsuariasService } from './usuarias.service.js';

@Module({
  controllers: [AccesoController],
  providers: [
    AuditoriaRepository,
    CodigoService,
    ContrasenaNuevaService,
    ContrasenasFiltradasService,
    ContrasenasService,
    DispositivosRepository,
    DispositivosService,
    EntrarService,
    IntentosRepository,
    IntentosService,
    PasosRepository,
    PasosService,
    SesionesRepository,
    SesionesService,
    UsuariasRepository,
    UsuariasService,
  ],
  exports: [PasosService, SesionesService],
})
export class AccesoModule {}
