import { Injectable } from '@nestjs/common';

import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';

@Injectable()
export class RecuperacionRepository {
  async sustituir(
    usuariaId: string,
    codigosHash: string[],
    creadoEn: Date,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.codigoRecuperacion.deleteMany({ where: { usuariaId } });
    await transaccion.codigoRecuperacion.createMany({
      data: codigosHash.map((codigoHash) => ({ usuariaId, codigoHash, creadoEn })),
    });
  }
}
