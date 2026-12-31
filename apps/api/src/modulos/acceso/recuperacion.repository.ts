import { Injectable } from '@nestjs/common';

import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

@Injectable()
export class RecuperacionRepository {
  constructor(private readonly prisma: PrismaService) {}

  contarSinUsar(usuariaId: string): Promise<number> {
    return this.prisma.codigoRecuperacion.count({ where: { usuariaId, usadoEn: null } });
  }

  async gastar(
    usuariaId: string,
    posiblesHash: string[],
    usadoEn: Date,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const { count } = await transaccion.codigoRecuperacion.updateMany({
      where: { usuariaId, codigoHash: { in: posiblesHash }, usadoEn: null },
      data: { usadoEn },
    });
    return count === 1;
  }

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
