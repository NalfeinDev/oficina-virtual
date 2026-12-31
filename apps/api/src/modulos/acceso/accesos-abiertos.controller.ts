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
  type DispositivosDeConfianza,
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
import { UsuariaActual } from '../../comun/decoradores/usuaria-actual.js';
import { quitarCookie } from './cookies.js';
import { SesionAbierta, type SesionReconocida } from './decoradores/sesion.js';
import { DispositivosService } from './dispositivos.service.js';
import { SesionesService } from './sesiones.service.js';

@Controller('acceso')
export class AccesosAbiertosController {
  constructor(
    private readonly sesiones: SesionesService,
    private readonly dispositivos: DispositivosService,
  ) {}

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
    await this.sesiones.cerrar(sesion.usuariaId, id, peticionId);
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
    @UsuariaActual() usuariaId: string,
    @Query({ schema: esquemaPeticionDePagina }) { pagina }: PeticionDePagina,
  ): Promise<DispositivosDeConfianza> {
    return this.dispositivos.listar(usuariaId, pagina);
  }

  @Delete('dispositivos/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  olvidarDispositivo(
    @UsuariaActual() usuariaId: string,
    @Param({ schema: esquemaIdentificador }) { id }: Identificador,
    @Origen() { peticionId }: OrigenDeLaPeticion,
  ): Promise<void> {
    return this.dispositivos.olvidar(usuariaId, id, peticionId);
  }
}
