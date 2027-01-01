import { Inject, Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { escribirAviso, type TipoDeAviso } from './reglas/carta-de-aviso.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class AvisosDeSeguridadService {
  constructor(
    private readonly envios: EnviosService,
    private readonly usuarias: UsuariasRepository,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  avisar(usuariaId: string, tipo: TipoDeAviso, navegador?: string): void {
    const { ORIGEN_PUBLICO: oficina, CORREO_DE_CONTACTO, NOMBRE_DE_CONTACTO } = this.entorno;
    const contacto = `${NOMBRE_DE_CONTACTO}: ${CORREO_DE_CONTACTO}`;
    const cuando = this.reloj.ahora();
    this.envios.encargar(async () => {
      const { correo } = await this.usuarias.leerPresentacion(usuariaId);
      return { para: correo, ...escribirAviso(tipo, { cuando, navegador, oficina, contacto }) };
    });
  }
}
