import { Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { ConocidosRepository } from './conocidos.repository.js';
import { ConocidosService } from './conocidos.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { EnlacesRepository } from './enlaces.repository.js';
import { PasosRepository } from './pasos.repository.js';
import { SesionesRepository } from './sesiones.repository.js';

interface DispositivoPorOlvidar {
  id: string;
  conocidoId: string | null;
}

export interface NavegadorQueSigue {
  sesion: string;
  conocido: string;
}

@Injectable()
export class CierreService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly dispositivos: DispositivosRepository,
    private readonly conocidos: ConocidosRepository,
    private readonly usoDeConocidos: ConocidosService,
    private readonly pasos: PasosRepository,
    private readonly enlaces: EnlacesRepository,
  ) {}

  async cerrarTodo(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.sesiones.borrarTodas(usuariaId, transaccion);
    await this.#olvidarLoPendiente(usuariaId, transaccion);
  }

  async cerrarLoDemas(
    { id, usuariaId }: SesionReconocida,
    transaccion: Transaccion,
  ): Promise<NavegadorQueSigue> {
    const sesion = crearIdentificador();
    const sigueAbierta = await this.sesiones.cambiarIdentificador(
      usuariaId,
      id,
      resumirIdentificador(sesion),
      transaccion,
    );
    if (!sigueAbierta) throw new ErrorDeDominio('SESION_CERRADA');
    await this.sesiones.borrarLasDemas(usuariaId, id, transaccion);
    await this.#olvidarLoPendiente(usuariaId, transaccion);
    return { sesion, conocido: await this.volverAConocer(usuariaId, transaccion) };
  }

  async volverAConocer(usuariaId: string, transaccion: Transaccion): Promise<string> {
    const { identificador } = await this.usoDeConocidos.apuntarUso(
      usuariaId,
      undefined,
      transaccion,
    );
    return identificador;
  }

  async olvidarDispositivos(
    { id, usuariaId }: SesionReconocida,
    dispositivos: DispositivoPorOlvidar[],
    transaccion: Transaccion,
  ): Promise<void> {
    const ids = dispositivos.map((dispositivo) => dispositivo.id);
    const conocidos = dispositivos.flatMap(({ conocidoId }) => conocidoId ?? []);
    await this.sesiones.borrarLasDeDispositivos(usuariaId, ids, { menos: id }, transaccion);
    await this.dispositivos.borrar(usuariaId, ids, transaccion);
    await this.conocidos.borrarLosQueSobran(usuariaId, conocidos, transaccion);
  }

  async #olvidarLoPendiente(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.dispositivos.borrarTodos(usuariaId, transaccion);
    await this.conocidos.borrarTodos(usuariaId, transaccion);
    await this.pasos.borrarTodos(usuariaId, transaccion);
    await this.enlaces.borrarSinUsar(usuariaId, transaccion);
  }
}
