import { Injectable } from '@nestjs/common';
import type { SesionActual } from '@oficina/contratos/acceso/sesion';

import type { SesionReconocida } from './decoradores/sesion.js';
import { RecuperacionService } from './recuperacion.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class UsuariasService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly recuperacion: RecuperacionService,
  ) {}

  async presentar({ usuariaId, estaIdentificada }: SesionReconocida): Promise<SesionActual> {
    const [{ nombre, correo }, quedanCodigosDeRecuperacion] = await Promise.all([
      this.usuarias.leerPresentacion(usuariaId),
      this.recuperacion.contarSinUsar(usuariaId),
    ]);
    return { nombre, correo, quedanCodigosDeRecuperacion, estaIdentificada };
  }
}
