import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';

interface Olvido {
  ahora: Date;
  sinFallosDesde: Date;
}

@Injectable()
export class LimpiezaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async limpiarAuditoria(): Promise<void> {
    await this.prisma.$queryRaw`SELECT public.limpiar_auditoria()`;
  }

  async borrarIntentosOlvidados({ ahora, sinFallosDesde }: Olvido): Promise<void> {
    await this.prisma.intentoDeAcceso.deleteMany({
      where: {
        actualizadoEn: { lt: sinFallosDesde },
        OR: [{ siguienteIntentoEn: null }, { siguienteIntentoEn: { lte: ahora } }],
      },
    });
  }
}
