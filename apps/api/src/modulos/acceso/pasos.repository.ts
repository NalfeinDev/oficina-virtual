import { Injectable } from '@nestjs/common';

import type { TipoDeAccesoPendiente } from '../../generado/prisma/client.js';
import type { DatoCifrado } from '../../infraestructura/cifrado/cifrar-campo.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import type { Paso } from './decoradores/paso.js';
import type { ContrasenaGuardada } from './reglas/cuenta-activa.js';

interface PasoNuevo {
  tipo: TipoDeAccesoPendiente;
  identificadorHash: string;
  enlaceId: string | null;
  creadoEn: Date;
  caducaEn: Date;
}

@Injectable()
export class PasosRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarPorHash(identificadorHash: string) {
    return this.prisma.accesoPendiente.findUnique({
      where: { identificadorHash },
      select: {
        id: true,
        usuariaId: true,
        tipo: true,
        contrasenaHash: true,
        fallos: true,
        caducaEn: true,
      },
    });
  }

  leerContenido({ id, usuariaId }: Paso) {
    return this.prisma.accesoPendiente.findUniqueOrThrow({
      where: { id, usuariaId },
      select: { enlaceId: true, contrasenaHash: true, pimientaVersion: true, totpCifrado: true },
    });
  }

  async crear(
    usuariaId: string,
    paso: PasoNuevo,
    transaccion: Transaccion = this.prisma,
  ): Promise<string> {
    const { id } = await transaccion.accesoPendiente.create({
      data: { usuariaId, ...paso },
      select: { id: true },
    });
    return id;
  }

  async guardarSecreto({ id, usuariaId }: Paso, totpCifrado: DatoCifrado): Promise<void> {
    await this.prisma.accesoPendiente.updateMany({
      where: { id, usuariaId },
      data: { totpCifrado },
    });
  }

  async guardarCredenciales(
    { id, usuariaId }: Paso,
    credenciales: ContrasenaGuardada & { totpCifrado: DatoCifrado },
  ): Promise<void> {
    await this.prisma.accesoPendiente.updateMany({
      where: { id, usuariaId },
      data: { ...credenciales, fallos: 0 },
    });
  }

  async sumarFallo({ id, usuariaId }: Paso): Promise<void> {
    await this.prisma.accesoPendiente.updateMany({
      where: { id, usuariaId },
      data: { fallos: { increment: 1 } },
    });
  }

  async gastar({ id, usuariaId }: Paso, transaccion: Transaccion): Promise<boolean> {
    const { count } = await transaccion.accesoPendiente.deleteMany({ where: { id, usuariaId } });
    return count === 1;
  }

  async borrarTodos(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.accesoPendiente.deleteMany({ where: { usuariaId } });
  }

  async borrarDeTipo(usuariaId: string, tipo: TipoDeAccesoPendiente): Promise<void> {
    await this.prisma.accesoPendiente.deleteMany({ where: { usuariaId, tipo } });
  }

  async borrarCaducados(
    usuariaId: string,
    ahora: Date,
    transaccion: Transaccion = this.prisma,
  ): Promise<void> {
    await transaccion.accesoPendiente.deleteMany({
      where: { usuariaId, caducaEn: { lte: ahora } },
    });
  }
}
