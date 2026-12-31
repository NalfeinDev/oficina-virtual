import { Injectable } from '@nestjs/common';
import type { SesionActual } from '@oficina/contratos/acceso/sesion';

import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class UsuariasService {
  constructor(private readonly usuarias: UsuariasRepository) {}

  async presentar(usuariaId: string): Promise<SesionActual> {
    const { nombre, correo } = await this.usuarias.leerPresentacion(usuariaId);
    return { nombre, correo };
  }
}
