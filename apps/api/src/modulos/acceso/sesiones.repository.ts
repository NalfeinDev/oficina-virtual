import { Injectable } from '@nestjs/common';

import type { Tramo } from '../../comun/paginacion/paginar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import type { Sitio } from '../../infraestructura/sitios/sitio.js';

interface SesionNueva extends Partial<Sitio> {
  identificadorHash: string;
  dispositivo: string;
  dispositivoId: string | undefined;
  creadoEn: Date;
  ultimoUsoEn: Date;
  verificadaEn: Date | null;
  caducaEn: Date;
}

export interface Vigencia {
  ahora: Date;
  usadasDesde: Date;
}

interface Seleccion extends Vigencia {
  tramo: Tramo;
}

const DATOS_PARA_ENSENAR = {
  id: true,
  dispositivo: true,
  dispositivoId: true,
  ciudad: true,
  region: true,
  pais: true,
  creadoEn: true,
  ultimoUsoEn: true,
} as const;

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
    const where = { usuariaId, ...estarVigente({ ahora, usadasDesde }) };
    return Promise.all([
      this.prisma.sesion.findMany({
        where,
        select: DATOS_PARA_ENSENAR,
        orderBy: [{ ultimoUsoEn: 'desc' }, { id: 'desc' }],
        ...tramo,
      }),
      this.prisma.sesion.count({ where }),
    ]);
  }

  async contarPorDispositivo(
    usuariaId: string,
    dispositivos: string[],
    vigencia: Vigencia,
  ): Promise<Map<string | null, number>> {
    const grupos = await this.prisma.sesion.groupBy({
      by: ['dispositivoId'],
      where: { usuariaId, dispositivoId: { in: dispositivos }, ...estarVigente(vigencia) },
      _count: true,
    });
    return new Map(grupos.map(({ dispositivoId, _count }) => [dispositivoId, _count]));
  }

  buscarVigente(usuariaId: string, id: string, vigencia: Vigencia) {
    return this.prisma.sesion.findUnique({
      where: { id, usuariaId, ...estarVigente(vigencia) },
      select: DATOS_PARA_ENSENAR,
    });
  }

  listarLasDemas(usuariaId: string, id: string, { tramo, ...vigencia }: Seleccion) {
    return this.prisma.sesion.findMany({
      where: { usuariaId, id: { not: id }, ...estarVigente(vigencia) },
      select: DATOS_PARA_ENSENAR,
      orderBy: [{ ultimoUsoEn: 'desc' }, { id: 'desc' }],
      ...tramo,
    });
  }

  contarLasDemas(usuariaId: string, id: string, vigencia: Vigencia): Promise<number> {
    return this.prisma.sesion.count({
      where: { usuariaId, id: { not: id }, ...estarVigente(vigencia) },
    });
  }

  async contarEnCadaDispositivo(
    usuariaId: string,
    vigencia: Vigencia,
  ): Promise<Map<string | null, number>> {
    const grupos = await this.prisma.sesion.groupBy({
      by: ['dispositivoId'],
      where: { usuariaId, dispositivoId: { not: null }, ...estarVigente(vigencia) },
      _count: true,
    });
    return new Map(grupos.map(({ dispositivoId, _count }) => [dispositivoId, _count]));
  }

  buscarDispositivo(usuariaId: string, id: string, transaccion: Transaccion = this.prisma) {
    return transaccion.sesion.findUnique({
      where: { id, usuariaId },
      select: { dispositivoId: true },
    });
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

  async borrarLasDeDispositivos(
    usuariaId: string,
    dispositivos: string[],
    { menos }: { menos: string },
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.sesion.deleteMany({
      where: { usuariaId, dispositivoId: { in: dispositivos }, id: { not: menos } },
    });
  }

  async borrarTodas(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducadas(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.sesion.deleteMany({ where: { usuariaId, caducaEn: { lte: ahora } } });
  }
}

function estarVigente({ ahora, usadasDesde }: Vigencia) {
  return { caducaEn: { gt: ahora }, ultimoUsoEn: { gt: usadasDesde } };
}
