import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { escribirAviso, type TipoDeAviso } from './reglas/carta-de-aviso.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class AvisosDeSeguridadService {
  constructor(
    private readonly envios: EnviosService,
    private readonly usuarias: UsuariasRepository,
    private readonly reloj: Reloj,
  ) {}

  avisar(usuariaId: string, tipo: TipoDeAviso, navegador?: string): void {
    const cuando = this.reloj.ahora();
    this.envios.encargar(async () => {
      const { correo } = await this.usuarias.leerPresentacion(usuariaId);
      return { para: correo, ...escribirAviso(tipo, { cuando, navegador }) };
    });
  }
}
