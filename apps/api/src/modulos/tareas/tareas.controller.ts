import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
  SerializeOptions,
} from '@nestjs/common';
import {
  type Aprendido,
  esquemaAprender,
  esquemaAprendido,
} from '@oficina/contratos/tareas/aprendido';
import {
  type CambiosDeTareas,
  type CambiosGuardados,
  esquemaCambiosDeTareas,
  esquemaCambiosGuardados,
  esquemaRangoDeTareas,
  esquemaTareas,
  type RangoDeTareas,
  type Tareas,
} from '@oficina/contratos/tareas/tarea';

import { UsuariaActual } from '../../comun/decoradores/usuaria-actual.js';
import { AprendidoService } from './aprendido.service.js';
import { GuardarTareasService } from './guardar-tareas.service.js';
import { TareasService } from './tareas.service.js';

@Controller('tareas')
export class TareasController {
  constructor(
    private readonly tareas: TareasService,
    private readonly cambios: GuardarTareasService,
    private readonly aprendido: AprendidoService,
  ) {}

  @Get()
  @SerializeOptions({ schema: esquemaTareas })
  listar(
    @UsuariaActual() usuariaId: string,
    @Query({ schema: esquemaRangoDeTareas }) rango: RangoDeTareas,
  ): Promise<Tareas> {
    return this.tareas.listar(usuariaId, rango);
  }

  @Post('cambios')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaCambiosGuardados })
  guardar(
    @UsuariaActual() usuariaId: string,
    @Body({ schema: esquemaCambiosDeTareas }) cambios: CambiosDeTareas,
  ): Promise<CambiosGuardados> {
    return this.cambios.guardar(usuariaId, cambios);
  }

  @Get('aprendido')
  @SerializeOptions({ schema: esquemaAprendido })
  leerLoAprendido(@UsuariaActual() usuariaId: string): Promise<Aprendido> {
    return this.aprendido.leer(usuariaId);
  }

  @Put('aprendido')
  @HttpCode(HttpStatus.NO_CONTENT)
  aprender(
    @UsuariaActual() usuariaId: string,
    @Body({ schema: esquemaAprender }) { palabras }: Aprendido,
  ): Promise<void> {
    return this.aprendido.aprender(usuariaId, palabras);
  }

  @Delete('aprendido')
  @HttpCode(HttpStatus.NO_CONTENT)
  olvidar(@UsuariaActual() usuariaId: string): Promise<void> {
    return this.aprendido.olvidar(usuariaId);
  }
}
