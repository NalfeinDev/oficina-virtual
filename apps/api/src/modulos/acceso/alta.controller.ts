import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  SerializeOptions,
} from '@nestjs/common';
import {
  type AbrirAlta,
  type AltaAbierta,
  type ElegirContrasena,
  esquemaAbrirAlta,
  esquemaAltaAbierta,
  esquemaElegirContrasena,
  esquemaTerminarAlta,
  type TerminarAlta,
} from '@oficina/contratos/acceso/alta';
import {
  type CodigosDeRecuperacion,
  esquemaCodigosDeRecuperacion,
  esquemaSecretoNuevo,
  type SecretoNuevo,
} from '@oficina/contratos/acceso/segundo-factor';
import type { Response } from 'express';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Publica } from '../../comun/decoradores/publica.js';
import { LimiteEstricto } from '../../comun/guards/limite-de-peticiones.js';
import { AltaService } from './alta.service.js';
import { ponerCookie, quitarCookie } from './cookies.js';
import { ConPaso, type Paso, PasoActual } from './decoradores/paso.js';

@Controller('acceso/alta')
export class AltaController {
  constructor(private readonly alta: AltaService) {}

  @Publica()
  @LimiteEstricto()
  @Post('abrir')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaAltaAbierta })
  async abrir(
    @Body({ schema: esquemaAbrirAlta }) { secreto }: AbrirAlta,
    @Origen() origen: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<AltaAbierta> {
    const { paso, datos } = await this.alta.abrir(secreto, origen);
    ponerCookie(respuesta, 'paso', paso);
    return datos;
  }

  @ConPaso('alta')
  @LimiteEstricto()
  @Post('contrasena')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaSecretoNuevo })
  elegirContrasena(
    @PasoActual() paso: Paso,
    @Body({ schema: esquemaElegirContrasena }) { contrasena }: ElegirContrasena,
    @Origen() origen: OrigenDeLaPeticion,
  ): Promise<SecretoNuevo> {
    return this.alta.elegirContrasena(paso, contrasena, origen);
  }

  @ConPaso('alta')
  @Post('terminar')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaCodigosDeRecuperacion })
  async terminar(
    @PasoActual() paso: Paso,
    @Body({ schema: esquemaTerminarAlta }) { codigo }: TerminarAlta,
    @Origen() origen: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<CodigosDeRecuperacion> {
    const { sesion, conocido, codigos } = await this.alta.terminar(paso, codigo, origen);
    quitarCookie(respuesta, 'paso');
    quitarCookie(respuesta, 'dispositivo');
    ponerCookie(respuesta, 'sesion', sesion);
    ponerCookie(respuesta, 'conocido', conocido);
    return { codigos };
  }
}
