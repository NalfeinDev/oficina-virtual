import { Inject, Injectable } from '@nestjs/common';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { CorreoSaliente } from '../../infraestructura/correo-saliente/correo-saliente.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { MS_DE_LA_INVITACION_POR_CORREO } from './duraciones.js';
import { EnlacesService } from './enlaces.service.js';
import { escribirInvitacion } from './reglas/carta-de-invitacion.js';
import type { DatosPropios } from './reglas/lleva-sus-datos.js';
import { UsuariasRepository } from './usuarias.repository.js';

const MS_PARA_ENVIARLA = 60_000;

export interface CuentaExistente {
  id: string;
  correo: string;
  estaActiva: boolean;
}

export class InvitacionNoEnviada extends Error {}

@Injectable()
export class InvitacionesService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly enlaces: EnlacesService,
    private readonly correo: CorreoSaliente,
    private readonly prisma: PrismaService,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async buscarCuenta(transaccion?: Transaccion): Promise<CuentaExistente | undefined> {
    const fila = await this.usuarias.buscarUnica(transaccion);
    if (!fila) return undefined;
    return { id: fila.id, correo: fila.correo, estaActiva: fila.totpActivadoEn !== null };
  }

  crearEnlace(datos: DatosPropios, cuenta: CuentaExistente | undefined): Promise<string> {
    return this.#enTransaccion(async (transaccion) => {
      const usuariaId = await this.#prepararCuenta(datos, cuenta, transaccion);
      return this.#escribirDireccion(await this.enlaces.crear(usuariaId, 'alta', transaccion));
    });
  }

  async enviarPorCorreo(datos: DatosPropios, cuenta: CuentaExistente | undefined): Promise<void> {
    if (cuenta?.estaActiva) {
      throw new Error('El alta de una cuenta activa no se puede rehacer por correo');
    }
    await this.#enTransaccion(async (transaccion) => {
      const usuariaId = await this.#prepararCuenta(datos, cuenta, transaccion);
      const secreto = await this.enlaces.crear(
        usuariaId,
        'alta',
        transaccion,
        MS_DE_LA_INVITACION_POR_CORREO,
      );
      await this.#enviar(datos, this.#escribirDireccion(secreto));
    });
  }

  #enTransaccion<T>(tarea: (transaccion: Transaccion) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(tarea, {
      isolationLevel: 'Serializable',
      timeout: MS_PARA_ENVIARLA,
    });
  }

  async #prepararCuenta(
    datos: DatosPropios,
    cuenta: CuentaExistente | undefined,
    transaccion: Transaccion,
  ): Promise<string> {
    const actual = await this.buscarCuenta(transaccion);
    if (actual?.id !== cuenta?.id || actual?.estaActiva !== cuenta?.estaActiva) {
      throw new Error('La cuenta ha cambiado mientras tanto');
    }
    if (!actual) return this.usuarias.crear(datos, transaccion);
    if (!actual.estaActiva) await this.usuarias.corregirDatos(actual.id, datos, transaccion);
    return actual.id;
  }

  async #enviar({ correo, nombre }: DatosPropios, direccion: string): Promise<void> {
    const invita = this.entorno.NOMBRE_DE_CONTACTO;
    try {
      await this.correo.enviar({
        para: correo,
        ...escribirInvitacion({ nombre, invita, direccion }),
      });
    } catch (error) {
      throw new InvitacionNoEnviada('La invitación no ha salido', { cause: error });
    }
  }

  #escribirDireccion(secreto: string): string {
    return `${this.entorno.ORIGEN_PUBLICO}/alta#${secreto}`;
  }
}
