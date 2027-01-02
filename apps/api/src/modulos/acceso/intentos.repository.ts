import { Injectable } from '@nestjs/common';

import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import type { Recuento, TipoDeContador } from './reglas/contar-intentos.js';
import type { TipoDeCupo } from './reglas/cupo-por-hora.js';

type TipoGuardado =
  TipoDeContador | TipoDeCupo | 'codigo_fallido' | 'codigo_del_dia' | 'aviso_de_fallos';

export interface Contador<Tipo extends TipoGuardado = TipoDeContador> {
  tipo: Tipo;
  claveHash: string;
}

@Injectable()
export class IntentosRepository {
  constructor(private readonly prisma: PrismaService) {}

  leerYBloquear(
    { tipo, claveHash }: Contador<TipoGuardado>,
    ahora: Date,
    transaccion: Transaccion,
  ): Promise<Recuento> {
    return transaccion.intentoDeAcceso.upsert({
      where: { tipo_claveHash: { tipo, claveHash } },
      create: { tipo, claveHash, actualizadoEn: ahora },
      update: { claveHash },
      select: { fallos: true, siguienteIntentoEn: true, actualizadoEn: true },
    });
  }

  leer({ tipo, claveHash }: Contador<TipoGuardado>): Promise<Recuento | null> {
    return this.prisma.intentoDeAcceso.findUnique({
      where: { tipo_claveHash: { tipo, claveHash } },
      select: { fallos: true, siguienteIntentoEn: true, actualizadoEn: true },
    });
  }

  async sustituir(
    contador: Contador<TipoGuardado>,
    { fallos, siguienteIntentoEn }: Recuento,
    nuevo: Recuento,
  ): Promise<boolean> {
    const { count } = await this.prisma.intentoDeAcceso.updateMany({
      where: { ...contador, fallos, siguienteIntentoEn },
      data: nuevo,
    });
    return count === 1;
  }

  async guardar(
    contador: Contador<TipoGuardado>,
    recuento: Recuento,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.intentoDeAcceso.updateMany({ where: contador, data: recuento });
  }

  async borrar(
    { tipo, claveHash }: Contador<TipoGuardado>,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.intentoDeAcceso.deleteMany({ where: { tipo, claveHash } });
  }

  async ponerACero(
    { tipo, claveHash }: Contador<TipoGuardado>,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.intentoDeAcceso.updateMany({
      where: { tipo, claveHash },
      data: { fallos: 0 },
    });
  }

  async ponerACeroSiNoEspera(
    { tipo, claveHash }: Contador<TipoGuardado>,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.intentoDeAcceso.updateMany({
      where: { tipo, claveHash, siguienteIntentoEn: null },
      data: { fallos: 0 },
    });
  }

  async devolver({ tipo, claveHash }: Contador<TipoGuardado>): Promise<void> {
    await this.prisma.intentoDeAcceso.updateMany({
      where: { tipo, claveHash, fallos: { gt: 0 } },
      data: { fallos: { decrement: 1 }, siguienteIntentoEn: null },
    });
  }
}
