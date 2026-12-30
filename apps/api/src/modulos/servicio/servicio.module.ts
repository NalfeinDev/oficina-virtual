import { Module } from '@nestjs/common';

import { ServicioController } from './servicio.controller.js';

@Module({ controllers: [ServicioController] })
export class ServicioModule {}
