import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { normalizeIp } from '@nestjs/throttler';
import type { Request } from 'express';
import { z } from 'zod';

import { BITS_DEL_BLOQUE_IPV6 } from '../guards/limite-de-peticiones.js';

const esquemaPeticionId = z.uuid();

export interface OrigenDeLaPeticion {
  ip: string;
  peticionId: string;
  navegador: string;
}

export const Origen = createParamDecorator(
  (_: unknown, contexto: ExecutionContext): OrigenDeLaPeticion => {
    const { ip, id, headers } = contexto.switchToHttp().getRequest<Request>();
    return {
      ip: normalizeIp(String(ip), BITS_DEL_BLOQUE_IPV6),
      peticionId: esquemaPeticionId.parse(id),
      navegador: String(headers['user-agent']),
    };
  },
);
