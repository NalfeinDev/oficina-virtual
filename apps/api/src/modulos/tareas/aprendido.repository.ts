import { Injectable } from '@nestjs/common';

import type { DatoCifrado } from '../../infraestructura/cifrado/cifrar-campo.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

@Injectable()
export class AprendidoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async leer(
    usuariaId: string,
    transaccion: Transaccion = this.prisma,
  ): Promise<DatoCifrado | undefined> {
    const fila = await transaccion.palabrasAprendidas.findUnique({
      where: { usuariaId },
      select: { palabrasCifradas: true },
    });
    return fila?.palabrasCifradas;
  }

  async guardar(
    usuariaId: string,
    palabrasCifradas: DatoCifrado,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.palabrasAprendidas.upsert({
      where: { usuariaId },
      create: { usuariaId, palabrasCifradas },
      update: { palabrasCifradas },
      select: { usuariaId: true },
    });
  }

  async olvidar(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.palabrasAprendidas.deleteMany({ where: { usuariaId } });
  }
}
