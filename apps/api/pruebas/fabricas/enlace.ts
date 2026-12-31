import type { INestApplication } from '@nestjs/common';

import type { TipoDeEnlace } from '../../src/generado/prisma/client.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { EnlacesService } from '../../src/modulos/acceso/enlaces.service.js';

export function crearEnlace(
  aplicacion: INestApplication,
  usuariaId: string,
  tipo: TipoDeEnlace = 'alta',
): Promise<string> {
  return aplicacion
    .get(PrismaService, { strict: false })
    .$transaction((transaccion) =>
      aplicacion.get(EnlacesService, { strict: false }).crear(usuariaId, tipo, transaccion),
    );
}
