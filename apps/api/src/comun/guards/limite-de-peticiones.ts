import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { hours, minutes, type ThrottlerModuleOptions } from '@nestjs/throttler';

export const PETICIONES_POR_MINUTO = 300;
export const PETICIONES_ESTRICTAS_POR_MINUTO = 20;
export const BITS_DEL_BLOQUE_IPV6 = 64;

export const LimiteEstricto = Reflector.createDecorator<void, true>({ transform: () => true });

export const LimitePorHora = Reflector.createDecorator<number>();

const POR_HORA = 'por_hora';

export const LIMITE_GLOBAL: ThrottlerModuleOptions = {
  throttlers: [
    { limit: PETICIONES_POR_MINUTO, ttl: minutes(1) },
    {
      name: 'estricto',
      limit: PETICIONES_ESTRICTAS_POR_MINUTO,
      ttl: minutes(1),
      skipIf: (contexto) => !tieneLimiteEstricto(contexto),
    },
    {
      name: POR_HORA,
      limit: leerLimitePorHora,
      ttl: hours(1),
      skipIf: (contexto) => leerLimitePorHora(contexto) === 0,
    },
  ],
  ipv6SubnetPrefix: BITS_DEL_BLOQUE_IPV6,
  generateKey: (contexto, ip, limite) =>
    limite === POR_HORA ? `${limite}:${contexto.getHandler().name}:${ip}` : `${limite}:${ip}`,
};

function tieneLimiteEstricto(contexto: ExecutionContext): boolean {
  return new Reflector().get(LimiteEstricto, contexto.getHandler()) ?? false;
}

function leerLimitePorHora(contexto: ExecutionContext): number {
  return new Reflector().get(LimitePorHora, contexto.getHandler()) ?? 0;
}
