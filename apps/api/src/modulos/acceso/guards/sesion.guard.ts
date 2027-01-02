import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';

import { Publica } from '../../../comun/decoradores/publica.js';
import type { PeticionConSesion } from '../../../comun/decoradores/usuaria-actual.js';
import { ErrorDeDominio } from '../../../comun/errores/error-de-dominio.js';
import { COOKIES, quitarCookie } from '../cookies.js';
import { ConPaso, type PeticionConPaso, type PasoSinSesion } from '../decoradores/paso.js';
import {
  ConIdentificacionReciente,
  QuitaLaCookieSiNoHaySesion,
  SinAlargarLaSesion,
} from '../decoradores/sesion.js';
import { PasosService } from '../pasos.service.js';
import { leerCookie } from '../reglas/leer-cookie.js';
import { SesionesService } from '../sesiones.service.js';

const ERRORES_DEL_PASO = {
  codigo: 'PASO_CADUCADO',
  alta: 'ALTA_CADUCADA',
} as const;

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
    else await this.#exigirSesion(peticion, contexto);
    return true;
  }

  async #exigirPaso(peticion: PeticionConPaso, tipo: PasoSinSesion): Promise<void> {
    const identificador = leerCookie(peticion.headers.cookie, COOKIES.paso.nombre);
    const paso = identificador && (await this.pasos.reconocer(identificador, tipo));
    if (!paso) throw new ErrorDeDominio(ERRORES_DEL_PASO[tipo]);
    peticion.paso = paso;
  }

  async #exigirSesion(peticion: PeticionConSesion, contexto: ExecutionContext): Promise<void> {
    const identificador = leerCookie(peticion.headers.cookie, COOKIES.sesion.nombre);
    if (!identificador) throw new ErrorDeDominio('SIN_SESION');
    const sesion = await this.#reconocer(identificador, contexto);
    const exigeIdentificarse = this.reflector.get(ConIdentificacionReciente, contexto.getHandler());
    if (exigeIdentificarse && !sesion.estaIdentificada) {
      throw new ErrorDeDominio('HAY_QUE_IDENTIFICARSE');
    }
    peticion.sesion = sesion;
  }

  async #reconocer(identificador: string, contexto: ExecutionContext) {
    const sinAlargarla = this.reflector.get(SinAlargarLaSesion, contexto.getHandler());
    const quitaLaCookie = this.reflector.get(QuitaLaCookieSiNoHaySesion, contexto.getHandler());
    try {
      return await this.sesiones.reconocer(identificador, { sinAlargarla });
    } catch (error) {
      if (quitaLaCookie && error instanceof ErrorDeDominio) {
        quitarCookie(contexto.switchToHttp().getResponse<Response>(), 'sesion');
      }
      throw error;
    }
  }
}
