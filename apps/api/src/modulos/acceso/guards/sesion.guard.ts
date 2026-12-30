import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { Publica } from '../../../comun/decoradores/publica.js';
import type { PeticionConSesion } from '../../../comun/decoradores/usuaria-actual.js';
import { ErrorDeDominio } from '../../../comun/errores/error-de-dominio.js';
import { leerCookie } from '../reglas/leer-cookie.js';
import { SesionesService } from '../sesiones.service.js';

export const COOKIE_DE_SESION = '__Host-sesion';

@Injectable()
export class SesionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sesiones: SesionesService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const destinos = [contexto.getHandler(), contexto.getClass()];
    if (this.reflector.getAllAndOverride(Publica, destinos)) return true;

    const peticion = contexto.switchToHttp().getRequest<PeticionConSesion>();
    const identificador = leerCookie(peticion.headers.cookie, COOKIE_DE_SESION);
    const sesion = identificador && (await this.sesiones.reconocer(identificador));
    if (!sesion) throw new ErrorDeDominio('SIN_SESION');
    peticion.sesion = sesion;
    return true;
  }
}
