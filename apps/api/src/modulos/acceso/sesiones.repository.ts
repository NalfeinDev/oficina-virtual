import { Injectable } from '@nestjs/common';

import type { Tramo } from '../../comun/paginacion/paginar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface SesionNueva {
  identificadorHash: string;
  dispositivo: string;
  creadoEn: Date;
  ultimoUsoEn: Date;
  verificadaEn: Date | null;
  caducaEn: Date;
}

interface Seleccion {
  ahora: Date;
  usadasDesde: Date;
  tramo: Tramo;
}

@Injectable()
export class SesionesRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarPorHash(identificadorHash: string) {
    return this.prisma.sesion.findUnique({
      where: { identificadorHash },
      select: { id: true, usuariaId: true, ultimoUsoEn: true, caducaEn: true, verificadaEn: true },
    });
  }

  async apuntarUso(usuariaId: string, id: string, ultimoUsoEn: Date): Promise<void> {
    await this.prisma.sesion.updateMany({ where: { id, usuariaId }, data: { ultimoUsoEn } });
  }

  async sigueAbierta(usuariaId: string, id: string, transaccion: Transaccion): Promise<boolean> {
    const fila = await transaccion.sesion.findUnique({
      where: { id, usuariaId },
      select: { id: true },
    });
    return fila !== null;
  }

  listarVigentes(usuariaId: string, { ahora, usadasDesde, tramo }: Seleccion) {
    const where = { usuariaId, caducaEn: { gt: ahora }, ultimoUsoEn: { gt: usadasDesde } };
    return Promise.all([
      this.prisma.sesion.findMany({
        where,
        select: { id: true, dispositivo: true, creadoEn: true, ultimoUsoEn: true },
        orderBy: [{ ultimoUsoEn: 'desc' }, { id: 'desc' }],
        ...tramo,
      }),
      this.prisma.sesion.count({ where }),
    ]);
  }

  async cambiarIdentificador(
    usuariaId: string,
    id: string,
    identificadorHash: string,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const { count } = await transaccion.sesion.updateMany({
      where: { id, usuariaId },
      data: { identificadorHash },
    });
    return count === 1;
  }

  async apuntarIdentificacion(
    usuariaId: string,
    id: string,
    verificadaEn: Date,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.sesion.updateMany({ where: { id, usuariaId }, data: { verificadaEn } });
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

  async borrar(usuariaId: string, id: string, transaccion: Transaccion): Promise<boolean> {
    const { count } = await transaccion.sesion.deleteMany({ where: { id, usuariaId } });
    return count === 1;
  }

  async borrarLasDemas(usuariaId: string, id: string, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId, id: { not: id } } });
  }

  async borrarTodas(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducadas(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId, caducaEn: { lte: ahora } } });
  }
}
