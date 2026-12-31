import { Injectable } from '@nestjs/common';

import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface SesionNueva {
  identificadorHash: string;
  dispositivo: string;
  creadoEn: Date;
  ultimoUsoEn: Date;
  verificadaEn: Date | null;
  caducaEn: Date;
}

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

  async crear(usuariaId: string, sesion: SesionNueva, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.create({ data: { usuariaId, ...sesion }, select: { id: true } });
  }

  async borrarPorHash(
    usuariaId: string,
    identificadorHash: string,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId, identificadorHash } });
  }

  async borrarTodas(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducadas(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId, caducaEn: { lte: ahora } } });
  }
}
