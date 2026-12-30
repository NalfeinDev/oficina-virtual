import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { ErrorDeDominio } from '../errores/error-de-dominio.js';

const METODOS_QUE_SOLO_LEEN = ['GET', 'HEAD', 'OPTIONS'];

@Injectable()
export class OrigenGuard implements CanActivate {
  constructor(@Inject(ENTORNO) private readonly entorno: Entorno) {}

  canActivate(contexto: ExecutionContext): boolean {
    const { method, headers } = contexto.switchToHttp().getRequest<Request>();
    if (METODOS_QUE_SOLO_LEEN.includes(method)) return true;
    if (headers.origin === this.entorno.ORIGEN_PUBLICO) return true;
    throw new ErrorDeDominio('ORIGEN_NO_PERMITIDO');
  }
}
