import { Inject, Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { SitiosService } from '../../infraestructura/sitios/sitios.service.js';
import { escribirAviso, type TipoDeAviso } from './reglas/carta-de-aviso.js';
import { RecuperacionRepository } from './recuperacion.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface Desde {
  cuando?: Date;
  ip?: string;
  navegador?: string;
  cuantosSitios?: number;
  cuantosFallos?: number;
}

@Injectable()
export class AvisosDeSeguridadService {
  constructor(
    private readonly envios: EnviosService,
    private readonly usuarias: UsuariasRepository,
    private readonly recuperacion: RecuperacionRepository,
    private readonly sitios: SitiosService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  avisar(
    usuariaId: string,
    tipo: TipoDeAviso,
    { cuando = this.reloj.ahora(), ip, navegador, cuantosSitios, cuantosFallos }: Desde = {},
  ): void {
    const { ORIGEN_PUBLICO: oficina, CORREO_DE_CONTACTO, NOMBRE_DE_CONTACTO } = this.entorno;
    const contacto = `${NOMBRE_DE_CONTACTO}: ${CORREO_DE_CONTACTO}`;
    const sitio = ip === undefined ? undefined : this.sitios.localizar(ip);
    this.envios.encargar(async () => {
      const [{ correo }, quedanCodigos] = await Promise.all([
        this.usuarias.leerPresentacion(usuariaId),
        this.recuperacion.contarSinUsar(usuariaId),
      ]);
      const lugar = { navegador, sitio, cuantosSitios, cuantosFallos };
      return {
        para: correo,
        ...escribirAviso(tipo, { cuando, ...lugar, quedanCodigos, oficina, contacto }),
      };
    });
  }
}
