import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { minutes, type ThrottlerModuleOptions } from '@nestjs/throttler';

export const PETICIONES_POR_MINUTO = 300;
export const PETICIONES_ESTRICTAS_POR_MINUTO = 20;
export const BITS_DEL_BLOQUE_IPV6 = 64;

export const LimiteEstricto = Reflector.createDecorator<void, true>({ transform: () => true });

export const LIMITE_GLOBAL: ThrottlerModuleOptions = {
  throttlers: [
    { limit: PETICIONES_POR_MINUTO, ttl: minutes(1) },
    {
      name: 'estricto',
      limit: PETICIONES_ESTRICTAS_POR_MINUTO,
      ttl: minutes(1),
      skipIf: (contexto) => !tieneLimiteEstricto(contexto),
    },
  ],
  ipv6SubnetPrefix: BITS_DEL_BLOQUE_IPV6,
  generateKey: (_contexto, ip, limite) => `${limite}:${ip}`,
};

function tieneLimiteEstricto(contexto: ExecutionContext): boolean {
  return new Reflector().get(LimiteEstricto, contexto.getHandler()) ?? false;
}
