import { Module } from '@nestjs/common';

import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AccesoController } from './acceso.controller.js';
import { AltaController } from './alta.controller.js';
import { AltaService } from './alta.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreService } from './cierre.service.js';
import { CodigoService } from './codigo.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { DispositivosService } from './dispositivos.service.js';
import { EnlacesRepository } from './enlaces.repository.js';
import { EnlacesService } from './enlaces.service.js';
import { EntrarService } from './entrar.service.js';
import { IntentosRepository } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { LimpiezaRepository } from './limpieza.repository.js';
import { LimpiezaService } from './limpieza.service.js';
import { LimpiezaTarea } from './limpieza.tarea.js';
import { PasosRepository } from './pasos.repository.js';
import { PasosService } from './pasos.service.js';
import { RecuperacionRepository } from './recuperacion.repository.js';
import { RecuperacionService } from './recuperacion.service.js';
import { SesionesRepository } from './sesiones.repository.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';
import { UsuariasService } from './usuarias.service.js';

@Module({
  controllers: [AccesoController, AltaController],
  providers: [
    AltaService,
    AuditoriaRepository,
    AvisosDeSeguridadService,
    CierreService,
    CodigoService,
    ContrasenaNuevaService,
    ContrasenasFiltradasService,
    ContrasenasService,
    DispositivosRepository,
    DispositivosService,
    EnlacesRepository,
    EnlacesService,
    EntrarService,
    IntentosRepository,
    IntentosService,
    LimpiezaRepository,
    LimpiezaService,
    LimpiezaTarea,
    PasosRepository,
    PasosService,
    RecuperacionRepository,
    RecuperacionService,
    SesionesRepository,
    SesionesService,
    UsuariasRepository,
    UsuariasService,
  ],
  exports: [PasosService, SesionesService],
})
export class AccesoModule {}
