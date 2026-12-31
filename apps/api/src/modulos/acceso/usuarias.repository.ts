import { Injectable } from '@nestjs/common';

import type { DatoCifrado } from '../../infraestructura/cifrado/cifrar-campo.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import {
  type ContrasenaGuardada,
  type CuentaActiva,
  leerCuentaActiva,
} from './reglas/cuenta-activa.js';

interface SegundoFactor {
  correo: string;
  totpCifrado: DatoCifrado;
  totpUltimoIntervalo: bigint | null;
}

@Injectable()
export class UsuariasRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarActiva(correo: string): Promise<CuentaActiva | undefined> {
    const fila = await this.prisma.usuaria.findUnique({
      where: { correo },
      select: { id: true, contrasenaHash: true, pimientaVersion: true, totpActivadoEn: true },
    });
    return leerCuentaActiva(fila);
  }

  leerPresentacion(usuariaId: string) {
    return this.prisma.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: { nombre: true, correo: true },
    });
  }

  async leerSegundoFactor(usuariaId: string): Promise<SegundoFactor> {
    const { totpCifrado, ...resto } = await this.prisma.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: { correo: true, totpCifrado: true, totpUltimoIntervalo: true },
    });
    if (!totpCifrado) throw new Error('La cuenta no tiene segundo factor');
    return { ...resto, totpCifrado };
  }

  async renovarHash(
    usuariaId: string,
    contrasenaHashAnterior: string,
    nueva: ContrasenaGuardada,
  ): Promise<void> {
    await this.prisma.usuaria.updateMany({
      where: { id: usuariaId, contrasenaHash: contrasenaHashAnterior },
      data: nueva,
    });
  }

  async gastarIntervalo(
    usuariaId: string,
    intervalo: bigint,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const { count } = await transaccion.usuaria.updateMany({
      where: {
        id: usuariaId,
        OR: [{ totpUltimoIntervalo: null }, { totpUltimoIntervalo: { lt: intervalo } }],
      },
      data: { totpUltimoIntervalo: intervalo },
    });
    return count === 1;
  }
}
