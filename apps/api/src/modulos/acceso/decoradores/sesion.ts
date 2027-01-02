import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { PeticionConSesion } from '../../../comun/decoradores/usuaria-actual.js';

export interface SesionReconocida {
  id: string;
  usuariaId: string;
  estaIdentificada: boolean;
}

export const ConIdentificacionReciente = Reflector.createDecorator<void, true>({
  transform: () => true,
});

export const SinAlargarLaSesion = Reflector.createDecorator<void, true>({
  transform: () => true,
});

export const QuitaLaCookieSiNoHaySesion = Reflector.createDecorator<void, true>({
  transform: () => true,
});

export const SesionAbierta = createParamDecorator((_: unknown, contexto: ExecutionContext) => {
  const { sesion } = contexto.switchToHttp().getRequest<PeticionConSesion>();
  if (!sesion) throw new Error('Esta ruta no exige sesión');
  return sesion;
});
