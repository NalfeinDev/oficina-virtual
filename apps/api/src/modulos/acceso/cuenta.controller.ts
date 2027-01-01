import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Res,
  SerializeOptions,
} from '@nestjs/common';
import {
  type CambiarContrasena,
  type ConfirmarSegundoFactor,
  esquemaCambiarContrasena,
  esquemaConfirmarSegundoFactor,
} from '@oficina/contratos/acceso/cuenta';
import {
  type CodigosDeRecuperacion,
  esquemaCodigosDeRecuperacion,
  esquemaSecretoNuevo,
  type SecretoNuevo,
} from '@oficina/contratos/acceso/segundo-factor';
import type { Response } from 'express';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { UsuariaActual } from '../../comun/decoradores/usuaria-actual.js';
import { LimitePorHora } from '../../comun/guards/limite-de-peticiones.js';
import { CambiarContrasenaService } from './cambiar-contrasena.service.js';
import { CambiarSegundoFactorService } from './cambiar-segundo-factor.service.js';
import { ponerCookie, quitarCookie } from './cookies.js';
import { Cookie } from './decoradores/cookie.js';
import {
  ConIdentificacionReciente,
  SesionAbierta,
  type SesionReconocida,
} from './decoradores/sesion.js';
import { RecuperacionService } from './recuperacion.service.js';

const CAMBIOS_POR_HORA = 10;
const CODIGOS_NUEVOS_POR_HORA = 5;

@Controller('acceso')
export class CuentaController {
  constructor(
    private readonly contrasena: CambiarContrasenaService,
    private readonly segundoFactor: CambiarSegundoFactorService,
    private readonly recuperacion: RecuperacionService,
  ) {}

  @ConIdentificacionReciente()
  @LimitePorHora(CAMBIOS_POR_HORA)
  @Put('contrasena')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cambiarContrasena(
    @SesionAbierta() abierta: SesionReconocida,
    @Body({ schema: esquemaCambiarContrasena }) { contrasena }: CambiarContrasena,
    @Origen() { peticionId }: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    const { sesion, conocido } = await this.contrasena.cambiar(abierta, contrasena, peticionId);
    ponerCookie(respuesta, 'sesion', sesion);
    quitarCookie(respuesta, 'dispositivo');
    ponerCookie(respuesta, 'conocido', conocido);
  }

  @ConIdentificacionReciente()
  @LimitePorHora(CAMBIOS_POR_HORA)
  @Post('segundo-factor')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaSecretoNuevo })
  async empezarSegundoFactor(
    @UsuariaActual() usuariaId: string,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<SecretoNuevo> {
    const { paso, secretoNuevo } = await this.segundoFactor.empezar(usuariaId);
    ponerCookie(respuesta, 'paso', paso);
    return secretoNuevo;
  }

  @ConIdentificacionReciente()
  @LimitePorHora(CAMBIOS_POR_HORA)
  @Post('segundo-factor/confirmar')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaCodigosDeRecuperacion })
  async confirmarSegundoFactor(
    @SesionAbierta() abierta: SesionReconocida,
    @Cookie('paso') paso: string | undefined,
    @Body({ schema: esquemaConfirmarSegundoFactor }) { codigo }: ConfirmarSegundoFactor,
    @Origen() { peticionId }: OrigenDeLaPeticion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<CodigosDeRecuperacion> {
    const { sesion, conocido, codigos } = await this.segundoFactor.confirmar(
      abierta,
      paso,
      codigo,
      peticionId,
    );
    ponerCookie(respuesta, 'sesion', sesion);
    quitarCookie(respuesta, 'paso');
    quitarCookie(respuesta, 'dispositivo');
    ponerCookie(respuesta, 'conocido', conocido);
    return { codigos };
  }

  @ConIdentificacionReciente()
  @LimitePorHora(CODIGOS_NUEVOS_POR_HORA)
  @Post('codigos-recuperacion')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaCodigosDeRecuperacion })
  async crearCodigos(
    @SesionAbierta() sesion: SesionReconocida,
    @Origen() { peticionId }: OrigenDeLaPeticion,
  ): Promise<CodigosDeRecuperacion> {
    return { codigos: await this.recuperacion.crearNuevos(sesion, peticionId) };
  }
}
