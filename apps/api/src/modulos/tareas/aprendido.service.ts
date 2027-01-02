import { Inject, Injectable } from '@nestjs/common';
import { type Aprendido, esquemaAprendido } from '@oficina/contratos/tareas/aprendido';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import {
  cifrar,
  descifrar,
  type LugarDelDato,
} from '../../infraestructura/cifrado/cifrar-campo.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AprendidoRepository } from './aprendido.repository.js';
import { TareasRepository } from './tareas.repository.js';

export const MAXIMO_DE_PALABRAS = 1000;

@Injectable()
export class AprendidoService {
  constructor(
    private readonly aprendido: AprendidoRepository,
    private readonly tareas: TareasRepository,
    private readonly prisma: PrismaService,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async leer(usuariaId: string, transaccion?: Transaccion): Promise<Aprendido> {
    const dato = await this.aprendido.leer(usuariaId, transaccion);
    if (!dato) return { palabras: {} };
    const texto = descifrar(dato, lugarDe(usuariaId), this.entorno.CLAVES_DE_CIFRADO);
    return esquemaAprendido.parse(JSON.parse(texto));
  }

  async aprender(usuariaId: string, nuevas: Aprendido['palabras']): Promise<void> {
    await this.prisma.$transaction(async (transaccion) => {
      await this.tareas.bloquear(usuariaId, transaccion);
      const { palabras } = await this.leer(usuariaId, transaccion);
      const deAntes = Object.entries(palabras).filter(
        ([palabra]) => !Object.hasOwn(nuevas, palabra),
      );
      const quedan = [...deAntes, ...Object.entries(nuevas)].slice(-MAXIMO_DE_PALABRAS);
      const texto = JSON.stringify({ palabras: Object.fromEntries(quedan) });
      const dato = cifrar(texto, lugarDe(usuariaId), this.entorno.CLAVES_DE_CIFRADO);
      await this.aprendido.guardar(usuariaId, dato, transaccion);
    });
  }

  async olvidar(usuariaId: string): Promise<void> {
    await this.prisma.$transaction(async (transaccion) => {
      await this.tareas.bloquear(usuariaId, transaccion);
      await this.aprendido.olvidar(usuariaId, transaccion);
    });
  }
}

function lugarDe(usuariaId: string): LugarDelDato {
  return {
    tabla: 'palabras_aprendidas',
    campo: 'palabras_cifradas',
    registroId: usuariaId,
    usuariaId,
  };
}
