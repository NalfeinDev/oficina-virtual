import { Injectable } from '@nestjs/common';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const AVISO = 'varios_fallos';

@Injectable()
export class FallosAlEntrarService {
  constructor(
    private readonly sitios: SitiosDeLosFallosService,
    private readonly avisos: AvisosDeSeguridadService,
  ) {}

  apuntar(usuariaId: string, haAgotadoLosLibres: boolean, origen: OrigenDeLaPeticion): void {
    this.sitios.apuntar(usuariaId, AVISO, origen.ip);
    if (!haAgotadoLosLibres) return;
    const cuantosSitios = this.sitios.contar(usuariaId, AVISO);
    this.avisos.avisar(usuariaId, AVISO, { ...origen, cuantosSitios });
  }
}
