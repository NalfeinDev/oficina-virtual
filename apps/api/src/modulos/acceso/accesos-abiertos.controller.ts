import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  Res,
  SerializeOptions,
} from '@nestjs/common';
import {
  type Acceso,
  type Accesos,
  type DispositivosDeConfianza,
  esquemaAcceso,
  esquemaAccesos,
  esquemaDispositivosDeConfianza,
  esquemaIdentificador,
  esquemaSesionesAbiertas,
  type Identificador,
  type SesionesAbiertas,
} from '@oficina/contratos/acceso/accesos-abiertos';
import {
  esquemaPeticionDePagina,
  type PeticionDePagina,
} from '@oficina/contratos/comun/paginacion';
import type { Response } from 'express';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { AccesosAbiertosService } from './accesos-abiertos.service.js';
import { quitarCookie } from './cookies.js';
import { SesionAbierta, type SesionReconocida } from './decoradores/sesion.js';
import { DispositivosService } from './dispositivos.service.js';
import { SesionesService } from './sesiones.service.js';

@Controller('acceso')
export class AccesosAbiertosController {
  constructor(
    private readonly accesos: AccesosAbiertosService,
    private readonly sesiones: SesionesService,
    private readonly dispositivos: DispositivosService,
  ) {}

  @Get('accesos')
  @SerializeOptions({ schema: esquemaAccesos })
  listar(
    @SesionAbierta() sesion: SesionReconocida,
    @Query({ schema: esquemaPeticionDePagina }) { pagina }: PeticionDePagina,
  ): Promise<Accesos> {
    return this.accesos.listar(sesion, pagina);
  }

  @Get('accesos/:id')
  @SerializeOptions({ schema: esquemaAcceso })
  leer(
    @SesionAbierta() sesion: SesionReconocida,
    @Param({ schema: esquemaIdentificador }) { id }: Identificador,
  ): Promise<Acceso> {
    return this.accesos.leer(sesion, id);
  }

  @Get('sesiones')
  @SerializeOptions({ schema: esquemaSesionesAbiertas })
  listarSesiones(
    @SesionAbierta() sesion: SesionReconocida,
    @Query({ schema: esquemaPeticionDePagina }) { pagina }: PeticionDePagina,
  ): Promise<SesionesAbiertas> {
    return this.sesiones.listar(sesion, pagina);
  }

  @Delete('sesiones/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cerrarSesion(
    @SesionAbierta() sesion: SesionReconocida,
    @Param({ schema: esquemaIdentificador }) { id }: Identificador,
    @Origen() { peticionId }: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    await this.sesiones.cerrar(sesion, id, peticionId);
    if (id === sesion.id) quitarCookie(respuesta, 'sesion');
  }

  @Delete('sesiones')
  @HttpCode(HttpStatus.NO_CONTENT)
  cerrarLasDemas(
    @SesionAbierta() sesion: SesionReconocida,
    @Origen() { peticionId }: OrigenDeLaPeticion,
  ): Promise<void> {
    return this.sesiones.cerrarLasDemas(sesion, peticionId);
  }

  @Get('dispositivos')
  @SerializeOptions({ schema: esquemaDispositivosDeConfianza })
  listarDispositivos(
    @SesionAbierta() sesion: SesionReconocida,
    @Query({ schema: esquemaPeticionDePagina }) { pagina }: PeticionDePagina,
  ): Promise<DispositivosDeConfianza> {
    return this.dispositivos.listar(sesion, pagina);
  }

  @Delete('dispositivos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  olvidarDispositivo(
    @SesionAbierta() sesion: SesionReconocida,
    @Param({ schema: esquemaIdentificador }) { id }: Identificador,
    @Origen() { peticionId }: OrigenDeLaPeticion,
  ): Promise<void> {
    return this.dispositivos.olvidar(sesion, id, peticionId);
  }
}
