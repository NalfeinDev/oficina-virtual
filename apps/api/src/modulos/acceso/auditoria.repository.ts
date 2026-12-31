import { Injectable } from '@nestjs/common';

import type { AccionAuditada, ResultadoAuditado } from '../../generado/prisma/client.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface Suceso {
  accion: AccionAuditada;
  resultado: ResultadoAuditado;
  peticionId: string;
}

@Injectable()
export class AuditoriaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async anotar(
    usuariaId: string | undefined,
    { accion, resultado, peticionId }: Suceso,
    transaccion: Transaccion = this.prisma,
  ): Promise<void> {
    await transaccion.auditoria.create({
      data: { usuariaId: usuariaId ?? null, accion, resultado, peticionId },
      select: { id: true },
    });
  }
}
