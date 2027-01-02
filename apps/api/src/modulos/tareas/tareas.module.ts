import { Module } from '@nestjs/common';

import { AprendidoRepository } from './aprendido.repository.js';
import { AprendidoService } from './aprendido.service.js';
import { GuardarTareasService } from './guardar-tareas.service.js';
import { LimpiezaDeTareasTarea } from './limpieza-de-tareas.tarea.js';
import { TareasController } from './tareas.controller.js';
import { TareasRepository } from './tareas.repository.js';
import { TareasService } from './tareas.service.js';

@Module({
  controllers: [TareasController],
  providers: [
    AprendidoRepository,
    AprendidoService,
    GuardarTareasService,
    LimpiezaDeTareasTarea,
    TareasRepository,
    TareasService,
  ],
})
export class TareasModule {}
