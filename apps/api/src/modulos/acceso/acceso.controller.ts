import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  SerializeOptions,
} from '@nestjs/common';
import { type Codigo, esquemaCodigo } from '@oficina/contratos/acceso/codigo';
import { esquemaIdentificarse, type Identificarse } from '@oficina/contratos/acceso/cuenta';
import {
  type Entrar,
  esquemaEntrar,
  esquemaResultadoDeEntrar,
  type ResultadoDeEntrar,
} from '@oficina/contratos/acceso/entrar';
import { esquemaSesionActual, type SesionActual } from '@oficina/contratos/acceso/sesion';
import type { Response } from 'express';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Publica } from '../../comun/decoradores/publica.js';
import { LimiteEstricto } from '../../comun/guards/limite-de-peticiones.js';
import { CodigoService } from './codigo.service.js';
import { ponerCookie, quitarCookie } from './cookies.js';
import { Cookie } from './decoradores/cookie.js';
import { ConPaso, type Paso, PasoActual } from './decoradores/paso.js';
import {
  SesionAbierta,
  type SesionReconocida,
  SinAlargarLaSesion,
  QuitaLaCookieSiNoHaySesion,
} from './decoradores/sesion.js';
import { EntrarService } from './entrar.service.js';
import { IdentificarseService } from './identificarse.service.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasService } from './usuarias.service.js';

@Controller('acceso')
export class AccesoController {
  constructor(
    private readonly acceso: EntrarService,
    private readonly codigos: CodigoService,
    private readonly usuarias: UsuariasService,
    private readonly sesiones: SesionesService,
    private readonly identificarse: IdentificarseService,
  ) {}

  @Publica()
  @LimiteEstricto()
  @Post('entrar')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaResultadoDeEntrar })
  async entrar(
    @Body({ schema: esquemaEntrar }) datos: Entrar,
    @Origen() origen: OrigenDeLaPeticion,
    @Cookie('sesion') sesion: string | undefined,
    @Cookie('dispositivo') dispositivo: string | undefined,
    @Cookie('conocido') conocido: string | undefined,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<ResultadoDeEntrar> {
    const entrada = await this.acceso.entrar(datos, origen, {
      sesion,
      dispositivo,
      conocido,
    });
    if (entrada.siguiente === 'codigo') ponerCookie(respuesta, 'paso', entrada.paso);
    else {
      quitarCookie(respuesta, 'paso');
      ponerCookie(respuesta, 'sesion', entrada.sesion);
    }
    return { siguiente: entrada.siguiente };
  }

  @ConPaso('codigo')
  @Post('codigo')
  @HttpCode(HttpStatus.NO_CONTENT)
  async comprobarCodigo(
    @PasoActual() paso: Paso,
    @Body({ schema: esquemaCodigo }) datos: Codigo,
    @Origen() origen: OrigenDeLaPeticion,
    @Cookie('sesion') sesion: string | undefined,
    @Cookie('dispositivo') dispositivo: string | undefined,
    @Cookie('conocido') conocido: string | undefined,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    const acceso = await this.codigos.comprobar(paso, datos, origen, {
      sesion,
      dispositivo,
      conocido,
    });
    quitarCookie(respuesta, 'paso');
    ponerCookie(respuesta, 'sesion', acceso.sesion);
    ponerCookie(respuesta, 'dispositivo', acceso.dispositivo);
    ponerCookie(respuesta, 'conocido', acceso.conocido);
  }

  @QuitaLaCookieSiNoHaySesion()
  @Post('salir')
  @HttpCode(HttpStatus.NO_CONTENT)
  async salir(
    @SesionAbierta() sesion: SesionReconocida,
    @Origen() { peticionId }: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    await this.sesiones.salir(sesion, peticionId);
    quitarCookie(respuesta, 'sesion');
    quitarCookie(respuesta, 'paso');
  }

  @Post('identificar-de-nuevo')
  @HttpCode(HttpStatus.NO_CONTENT)
  identificarDeNuevo(
    @SesionAbierta() sesion: SesionReconocida,
    @Body({ schema: esquemaIdentificarse }) datos: Identificarse,
    @Origen() origen: OrigenDeLaPeticion,
  ): Promise<void> {
    return this.identificarse.identificar(sesion, datos, origen);
  }

  @Get('sesion')
  @SerializeOptions({ schema: esquemaSesionActual })
  leerSesionActual(@SesionAbierta() sesion: SesionReconocida): Promise<SesionActual> {
    return this.usuarias.presentar(sesion);
  }

  @SinAlargarLaSesion()
  @Get('sesion/sigue-abierta')
  @HttpCode(HttpStatus.NO_CONTENT)
  sigueAbierta(): void {
    return;
  }
}
