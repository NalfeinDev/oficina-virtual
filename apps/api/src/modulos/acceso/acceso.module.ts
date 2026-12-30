import { Module } from '@nestjs/common';

import { SesionesRepository } from './sesiones.repository.js';
import { SesionesService } from './sesiones.service.js';

@Module({ providers: [SesionesRepository, SesionesService], exports: [SesionesService] })
export class AccesoModule {}
