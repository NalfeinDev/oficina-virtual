import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import {
  type ComprobarEnlace,
  type ContrasenaOlvidada,
  esquemaComprobarEnlace,
  esquemaContrasenaOlvidada,
  esquemaRestablecer,
  type Restablecer,
} from '@oficina/contratos/acceso/cuenta';
import type { Response } from 'express';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Publica } from '../../comun/decoradores/publica.js';
import { LimiteEstricto } from '../../comun/guards/limite-de-peticiones.js';
import { ContrasenaOlvidadaService } from './contrasena-olvidada.service.js';
import { ponerCookie, quitarCookie } from './cookies.js';
import { Cookie } from './decoradores/cookie.js';

@Controller('acceso/contrasena')
export class ContrasenaOlvidadaController {
  constructor(private readonly olvidada: ContrasenaOlvidadaService) {}

  @Publica()
  @LimiteEstricto()
  @Post('olvidada')
  @HttpCode(HttpStatus.NO_CONTENT)
  pedirEnlace(
    @Body({ schema: esquemaContrasenaOlvidada }) { correo }: ContrasenaOlvidada,
    @Origen() origen: OrigenDeLaPeticion,
    @Cookie('conocido') conocido: string | undefined,
  ): Promise<void> {
    return this.olvidada.pedirEnlace(correo, origen, conocido);
  }

  @Publica()
  @LimiteEstricto()
  @Post('comprobar-enlace')
  @HttpCode(HttpStatus.NO_CONTENT)
  comprobarEnlace(
    @Body({ schema: esquemaComprobarEnlace }) { secreto }: ComprobarEnlace,
    @Origen() origen: OrigenDeLaPeticion,
  ): Promise<void> {
    return this.olvidada.comprobarEnlace(secreto, origen);
  }

  @Publica()
  @LimiteEstricto()
  @Post('restablecer')
  @HttpCode(HttpStatus.NO_CONTENT)
  async restablecer(
    @Body({ schema: esquemaRestablecer }) datos: Restablecer,
    @Origen() origen: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    const conocido = await this.olvidada.restablecer(datos, origen);
    quitarCookie(respuesta, 'sesion');
    quitarCookie(respuesta, 'dispositivo');
    ponerCookie(respuesta, 'conocido', conocido);
  }
}
