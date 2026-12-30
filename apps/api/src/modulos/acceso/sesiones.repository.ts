import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';

@Injectable()
export class SesionesRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarPorHash(identificadorHash: string) {
    return this.prisma.sesion.findUnique({
      where: { identificadorHash },
      select: { id: true, usuariaId: true, ultimoUsoEn: true, caducaEn: true },
    });
  }

  async apuntarUso(usuariaId: string, id: string, ultimoUsoEn: Date): Promise<void> {
    await this.prisma.sesion.updateMany({ where: { id, usuariaId }, data: { ultimoUsoEn } });
  }
}
