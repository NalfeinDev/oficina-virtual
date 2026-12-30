import type { INestApplication } from '@nestjs/common';

/** Lo que comparten el arranque real y las pruebas de integración. */
export function configurarAplicacion(aplicacion: INestApplication): void {
  aplicacion.setGlobalPrefix('api');
}
