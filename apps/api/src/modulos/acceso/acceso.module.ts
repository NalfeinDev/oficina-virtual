import { Module } from '@nestjs/common';

import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AccesoController } from './acceso.controller.js';
import { AltaController } from './alta.controller.js';
import { AltaService } from './alta.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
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
import { InvitacionesService } from './invitaciones.service.js';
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
import { AccesosAbiertosController } from './accesos-abiertos.controller.js';
import { AccesosAbiertosService } from './accesos-abiertos.service.js';
import { ContrasenaOlvidadaController } from './contrasena-olvidada.controller.js';
import { CuentaController } from './cuenta.controller.js';
import { CambiarContrasenaService } from './cambiar-contrasena.service.js';
import { CambiarSegundoFactorService } from './cambiar-segundo-factor.service.js';
import { ContrasenaOlvidadaService } from './contrasena-olvidada.service.js';
import { CuposService } from './cupos.service.js';
import { IdentificarseService } from './identificarse.service.js';
import { SegundoFactorService } from './segundo-factor.service.js';
import { ConocidosRepository } from './conocidos.repository.js';
import { ConocidosService } from './conocidos.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { FallosDelCodigoService } from './fallos-del-codigo.service.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

@Module({
  controllers: [
    AccesoController,
    AccesosAbiertosController,
    AltaController,
    ContrasenaOlvidadaController,
    CuentaController,
  ],
  providers: [
    AccesosAbiertosService,
    ConocidosRepository,
    ConocidosService,
    FallosAlEntrarService,
    FallosDelCodigoService,
    SitiosDeLosFallosService,
    CambiarContrasenaService,
    CambiarSegundoFactorService,
    ContrasenaOlvidadaService,
    CuposService,
    IdentificarseService,
    SegundoFactorService,
    AltaService,
    AuditoriaRepository,
    AvisosDeSeguridadService,
    CierreDelCodigoService,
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
    InvitacionesService,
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
