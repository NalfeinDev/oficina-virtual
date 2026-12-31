import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { Publica } from '../../../comun/decoradores/publica.js';
import type { PeticionConSesion } from '../../../comun/decoradores/usuaria-actual.js';
import { ErrorDeDominio } from '../../../comun/errores/error-de-dominio.js';
import type { TipoDeAccesoPendiente } from '../../../generado/prisma/client.js';
import { COOKIES } from '../cookies.js';
import { ConPaso, type PeticionConPaso } from '../decoradores/paso.js';
import { PasosService } from '../pasos.service.js';
import { leerCookie } from '../reglas/leer-cookie.js';
import { SesionesService } from '../sesiones.service.js';

@Injectable()
export class SesionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sesiones: SesionesService,
    private readonly pasos: PasosService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const destinos = [contexto.getHandler(), contexto.getClass()];
    if (this.reflector.getAllAndOverride(Publica, destinos)) return true;

    const peticion = contexto.switchToHttp().getRequest<PeticionConSesion & PeticionConPaso>();
    const tipoDePaso = this.reflector.get(ConPaso, contexto.getHandler());
    if (tipoDePaso) await this.#exigirPaso(peticion, tipoDePaso);
    else await this.#exigirSesion(peticion);
    return true;
  }

  async #exigirPaso(peticion: PeticionConPaso, tipo: TipoDeAccesoPendiente): Promise<void> {
    const identificador = leerCookie(peticion.headers.cookie, COOKIES.paso.nombre);
    const paso = identificador && (await this.pasos.reconocer(identificador, tipo));
    if (!paso) throw new ErrorDeDominio('PASO_CADUCADO');
    peticion.paso = paso;
  }

  async #exigirSesion(peticion: PeticionConSesion): Promise<void> {
    const identificador = leerCookie(peticion.headers.cookie, COOKIES.sesion.nombre);
    const sesion = identificador && (await this.sesiones.reconocer(identificador));
    if (!sesion) throw new ErrorDeDominio('SIN_SESION');
    peticion.sesion = sesion;
  }
}
