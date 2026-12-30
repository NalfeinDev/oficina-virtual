import type { INestApplication } from '@nestjs/common';

export function configurarAplicacion(aplicacion: INestApplication): void {
  aplicacion.setGlobalPrefix('api');
}
