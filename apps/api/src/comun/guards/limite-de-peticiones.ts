import { minutes, type ThrottlerModuleOptions } from '@nestjs/throttler';

export const PETICIONES_POR_MINUTO = 300;
const BITS_DEL_BLOQUE_IPV6 = 64;

export const LIMITE_GLOBAL: ThrottlerModuleOptions = {
  throttlers: [{ limit: PETICIONES_POR_MINUTO, ttl: minutes(1) }],
  ipv6SubnetPrefix: BITS_DEL_BLOQUE_IPV6,
  generateKey: (_contexto, ip, limite) => `${limite}:${ip}`,
};
