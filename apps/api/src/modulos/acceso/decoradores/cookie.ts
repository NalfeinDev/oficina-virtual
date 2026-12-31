import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import { COOKIES, type NombreDeCookie } from '../cookies.js';
import { leerCookie } from '../reglas/leer-cookie.js';

export const Cookie = createParamDecorator((cual: NombreDeCookie, contexto: ExecutionContext) => {
  const { headers } = contexto.switchToHttp().getRequest<Request>();
  return leerCookie(headers.cookie, COOKIES[cual].nombre);
});
