import { Injectable } from '@nestjs/common';

import type { TipoDeAccesoPendiente } from '../../generado/prisma/client.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface PasoNuevo {
  tipo: TipoDeAccesoPendiente;
  identificadorHash: string;
  creadoEn: Date;
  caducaEn: Date;
}

@Injectable()
export class PasosRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarPorHash(identificadorHash: string) {
    return this.prisma.accesoPendiente.findUnique({
      where: { identificadorHash },
      select: { id: true, usuariaId: true, tipo: true, fallos: true, caducaEn: true },
    });
  }

  async crear(usuariaId: string, paso: PasoNuevo): Promise<void> {
    await this.prisma.accesoPendiente.create({
      data: { usuariaId, ...paso },
      select: { id: true },
    });
  }

  async sumarFallo(usuariaId: string, id: string): Promise<void> {
    await this.prisma.accesoPendiente.updateMany({
      where: { id, usuariaId },
      data: { fallos: { increment: 1 } },
    });
  }

  async gastar(usuariaId: string, id: string, transaccion: Transaccion): Promise<boolean> {
    const { count } = await transaccion.accesoPendiente.deleteMany({ where: { id, usuariaId } });
    return count === 1;
  }

  async borrarCaducados(usuariaId: string, ahora: Date): Promise<void> {
    await this.prisma.accesoPendiente.deleteMany({
      where: { usuariaId, caducaEn: { lte: ahora } },
    });
  }
}
