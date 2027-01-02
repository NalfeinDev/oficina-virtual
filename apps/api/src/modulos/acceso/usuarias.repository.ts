import { Injectable } from '@nestjs/common';

import type { DatoCifrado } from '../../infraestructura/cifrado/cifrar-campo.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import {
  type ContrasenaGuardada,
  type CuentaActiva,
  leerCuentaActiva,
} from './reglas/cuenta-activa.js';
import type { DatosPropios } from './reglas/lleva-sus-datos.js';

export interface CuentaConDatos extends CuentaActiva, DatosPropios {}

interface SegundoFactor {
  totpCifrado: DatoCifrado;
  totpUltimoIntervalo: bigint | null;
}

interface Credenciales extends ContrasenaGuardada {
  totpCifrado: DatoCifrado;
  totpActivadoEn: Date;
  totpUltimoIntervalo: bigint;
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

  async bloquear(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.$queryRaw`
      SELECT id FROM usuarias WHERE id = ${usuariaId}::uuid FOR NO KEY UPDATE`;
  }

  async estaActiva(usuariaId: string, transaccion: Transaccion): Promise<boolean> {
    const fila = await transaccion.usuaria.findUnique({
      where: { id: usuariaId, totpActivadoEn: { not: null } },
      select: { id: true },
    });
    return fila !== null;
  }

  async sigueTeniendo(
    usuariaId: string,
    contrasenaHash: string,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const fila = await transaccion.usuaria.findUnique({
      where: { id: usuariaId, contrasenaHash },
      select: { id: true },
    });
    return fila !== null;
  }

  async tieneElCodigoCerrado(
    usuariaId: string,
    transaccion: Transaccion = this.prisma,
  ): Promise<boolean> {
    const { codigoCerradoEn } = await transaccion.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: { codigoCerradoEn: true },
    });
    return codigoCerradoEn !== null;
  }

  async cerrarElCodigo(
    usuariaId: string,
    codigoCerradoEn: Date | null,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.usuaria.updateMany({ where: { id: usuariaId }, data: { codigoCerradoEn } });
  }

  leerPresentacion(usuariaId: string) {
    return this.prisma.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: { nombre: true, correo: true },
    });
  }

  async leerSegundoFactor(
    usuariaId: string,
    transaccion: Transaccion = this.prisma,
  ): Promise<SegundoFactor> {
    const { totpCifrado, totpUltimoIntervalo } = await transaccion.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: { totpCifrado: true, totpUltimoIntervalo: true },
    });
    if (!totpCifrado) throw new Error('La cuenta no tiene segundo factor');
    return { totpCifrado, totpUltimoIntervalo };
  }

  async leerCuenta(usuariaId: string): Promise<CuentaConDatos> {
    const { nombre, correo, ...fila } = await this.prisma.usuaria.findUniqueOrThrow({
      where: { id: usuariaId },
      select: {
        id: true,
        nombre: true,
        correo: true,
        contrasenaHash: true,
        pimientaVersion: true,
        totpActivadoEn: true,
      },
    });
    const cuenta = leerCuentaActiva(fila);
    if (!cuenta) throw new Error('La cuenta no está activa');
    return { ...cuenta, nombre, correo };
  }

  async cambiarContrasena(
    usuariaId: string,
    contrasenaHashAnterior: string,
    nueva: ContrasenaGuardada,
    transaccion: Transaccion = this.prisma,
  ): Promise<boolean> {
    const { count } = await transaccion.usuaria.updateMany({
      where: { id: usuariaId, contrasenaHash: contrasenaHashAnterior },
      data: nueva,
    });
    return count === 1;
  }

  buscarUnica(transaccion: Transaccion = this.prisma) {
    return transaccion.usuaria.findFirst({
      select: { id: true, correo: true, totpActivadoEn: true },
    });
  }

  async crear(datos: DatosPropios, transaccion: Transaccion): Promise<string> {
    const { id } = await transaccion.usuaria.create({ data: datos, select: { id: true } });
    return id;
  }

  async corregirDatos(
    usuariaId: string,
    datos: DatosPropios,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.usuaria.updateMany({ where: { id: usuariaId }, data: datos });
  }

  async guardarCredenciales(
    usuariaId: string,
    credenciales: Partial<Credenciales>,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.usuaria.updateMany({ where: { id: usuariaId }, data: credenciales });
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
