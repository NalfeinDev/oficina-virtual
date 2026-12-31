import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export type TipoDePaso = 'codigo' | 'alta';

export interface Paso {
  id: string;
  usuariaId: string;
}

export interface PeticionConPaso extends Request {
  paso?: Paso;
}

export const ConPaso = Reflector.createDecorator<TipoDePaso>();

export const PasoActual = createParamDecorator((_: unknown, contexto: ExecutionContext) => {
  const { paso } = contexto.switchToHttp().getRequest<PeticionConPaso>();
  if (!paso) throw new Error('Esta ruta no exige el paso intermedio');
  return paso;
});
