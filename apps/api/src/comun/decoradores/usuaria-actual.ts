import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export interface PeticionConSesion extends Request {
  sesion?: { id: string; usuariaId: string; estaIdentificada: boolean };
}

export const UsuariaActual = createParamDecorator((_: unknown, contexto: ExecutionContext) => {
  const { sesion } = contexto.switchToHttp().getRequest<PeticionConSesion>();
  if (!sesion) throw new Error('Una ruta sin sesión no tiene usuaria');
  return sesion.usuariaId;
});
