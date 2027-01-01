import { Injectable, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { SitiosService } from './sitios.service.js';

const CADA_DIA_A_LAS_CINCO = '0 5 * * *';

@Injectable()
export class SitiosTarea implements OnApplicationBootstrap {
  constructor(private readonly sitios: SitiosService) {}

  onApplicationBootstrap(): void {
    void this.sitios.releer();
  }

  @Cron(CADA_DIA_A_LAS_CINCO, { timeZone: 'Europe/Madrid', waitForCompletion: true })
  releerCadaDia(): Promise<void> {
    return this.sitios.releer();
  }
}
