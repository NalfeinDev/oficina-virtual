import { Injectable } from '@nestjs/common';

import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { EnlacesRepository } from './enlaces.repository.js';
import { PasosRepository } from './pasos.repository.js';
import { SesionesRepository } from './sesiones.repository.js';

@Injectable()
export class CierreService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly dispositivos: DispositivosRepository,
    private readonly pasos: PasosRepository,
    private readonly enlaces: EnlacesRepository,
  ) {}

  async cerrarTodo(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.sesiones.borrarTodas(usuariaId, transaccion);
    await this.dispositivos.borrarTodos(usuariaId, transaccion);
    await this.pasos.borrarTodos(usuariaId, transaccion);
    await this.enlaces.borrarSinUsar(usuariaId, transaccion);
  }
}
