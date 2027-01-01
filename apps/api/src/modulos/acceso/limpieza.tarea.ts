import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { LimpiezaService } from './limpieza.service.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const CADA_DIA_A_LAS_CUATRO = '0 4 * * *';

@Injectable()
export class LimpiezaTarea implements OnApplicationBootstrap {
  constructor(
    private readonly limpieza: LimpiezaService,
    private readonly sitios: SitiosDeLosFallosService,
  ) {}

  onApplicationBootstrap(): void {
    void this.limpieza.limpiar();
  }

  @Cron(CADA_DIA_A_LAS_CUATRO, { timeZone: 'Europe/Madrid', waitForCompletion: true })
  limpiarCadaDia(): Promise<void> {
    return this.limpieza.limpiar();
  }

  @Cron(CronExpression.EVERY_HOUR)
  olvidarSitiosCadaHora(): void {
    this.sitios.olvidarLosAntiguos();
  }
}
