import { Global, Module } from '@nestjs/common';

import { SitiosService } from './sitios.service.js';
import { SitiosTarea } from './sitios.tarea.js';

@Global()
@Module({ providers: [SitiosService, SitiosTarea], exports: [SitiosService] })
export class SitiosModule {}
