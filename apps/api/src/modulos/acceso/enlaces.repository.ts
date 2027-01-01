import { Injectable } from '@nestjs/common';

import type { TipoDeEnlace } from '../../generado/prisma/client.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface EnlaceNuevo {
  tipo: TipoDeEnlace;
  identificadorHash: string;
  creadoEn: Date;
  caducaEn: Date;
}

@Injectable()
export class EnlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarVivo(tipo: TipoDeEnlace, identificadorHash: string, ahora: Date) {
    return this.prisma.enlaceUnUso.findUnique({
      where: { identificadorHash, tipo, usadoEn: null, caducaEn: { gt: ahora } },
      select: { id: true, usuariaId: true, caducaEn: true },
    });
  }

  async borrarTodos(
    usuariaId: string,
    tipo: TipoDeEnlace,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.enlaceUnUso.deleteMany({ where: { usuariaId, tipo } });
  }

  async borrarCaducados(
    usuariaId: string,
    tipo: TipoDeEnlace,
    ahora: Date,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.enlaceUnUso.deleteMany({
      where: { usuariaId, tipo, caducaEn: { lte: ahora } },
    });
  }

  async guardar(usuariaId: string, enlace: EnlaceNuevo, transaccion: Transaccion): Promise<void> {
    await transaccion.enlaceUnUso.create({
      data: { usuariaId, ...enlace },
      select: { id: true },
    });
  }

  async gastar(
    usuariaId: string,
    id: string,
    ahora: Date,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const { count } = await transaccion.enlaceUnUso.updateMany({
      where: { id, usuariaId, usadoEn: null, caducaEn: { gt: ahora } },
      data: { usadoEn: ahora },
    });
    return count === 1;
  }

  async borrarSinUsar(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.enlaceUnUso.deleteMany({ where: { usuariaId, usadoEn: null } });
  }
}
