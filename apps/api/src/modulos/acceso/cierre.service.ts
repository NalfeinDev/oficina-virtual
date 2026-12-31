import { Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { ConocidosRepository } from './conocidos.repository.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { EnlacesRepository } from './enlaces.repository.js';
import { PasosRepository } from './pasos.repository.js';
import { SesionesRepository } from './sesiones.repository.js';

@Injectable()
export class CierreService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly dispositivos: DispositivosRepository,
    private readonly conocidos: ConocidosRepository,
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
  ): Promise<string> {
    const identificador = crearIdentificador();
    const sigueAbierta = await this.sesiones.cambiarIdentificador(
      usuariaId,
      id,
      resumirIdentificador(identificador),
      transaccion,
    );
    if (!sigueAbierta) throw new ErrorDeDominio('SIN_SESION');
    await this.sesiones.borrarLasDemas(usuariaId, id, transaccion);
    await this.#olvidarLoPendiente(usuariaId, transaccion);
    return identificador;
  }

  async #olvidarLoPendiente(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.dispositivos.borrarTodos(usuariaId, transaccion);
    await this.conocidos.borrarTodos(usuariaId, transaccion);
    await this.pasos.borrarTodos(usuariaId, transaccion);
    await this.enlaces.borrarSinUsar(usuariaId, transaccion);
  }
}
