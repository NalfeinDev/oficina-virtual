import { Injectable } from '@nestjs/common';

import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface DispositivoNuevo {
  identificadorHash: string;
  nombre: string;
  creadoEn: Date;
  caducaEn: Date;
}

@Injectable()
export class DispositivosRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarVigente(
    usuariaId: string,
    identificadorHash: string,
    ahora: Date,
    transaccion: Transaccion = this.prisma,
  ) {
    return transaccion.dispositivoConfianza.findUnique({
      where: { usuariaId, identificadorHash, caducaEn: { gt: ahora } },
      select: { id: true },
    });
  }

  async crear(
    usuariaId: string,
    dispositivo: DispositivoNuevo,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.dispositivoConfianza.create({
      data: { usuariaId, ...dispositivo },
      select: { id: true },
    });
  }

  async borrarPorHash(
    usuariaId: string,
    identificadorHash: string,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({ where: { usuariaId, identificadorHash } });
  }

  async borrarTodos(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducados(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({
      where: { usuariaId, caducaEn: { lte: ahora } },
    });
  }
}
