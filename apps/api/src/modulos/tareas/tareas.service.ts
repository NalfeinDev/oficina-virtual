import { Inject, Injectable } from '@nestjs/common';
import type { RangoDeTareas, Tareas } from '@oficina/contratos/tareas/tarea';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { cifrarTextos, leerFila } from './reglas/fila-de-tarea.js';
import { TareasRepository } from './tareas.repository.js';

const SIN_TEXTOS = { texto: '', descripcion: '' };
const MS_HASTA_ELIMINAR_LO_BORRADO = 30 * 24 * 60 * 60_000;

@Injectable()
export class TareasService {
  constructor(
    private readonly tareas: TareasRepository,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async listar(usuariaId: string, rango: RangoDeTareas): Promise<Tareas> {
    const filas = await this.tareas.listar(usuariaId, rango);
    return {
      tareas: filas
        .filter(({ borradaEn }) => !borradaEn)
        .map((fila) => leerFila(fila, this.entorno.CLAVES_DE_CIFRADO)),
      diasBorrados: filas
        .filter(({ borradaEn }) => borradaEn)
        .map(({ clave, version }) => ({ id: clave, version })),
    };
  }

  async eliminarLoBorradoHaceTiempo(): Promise<void> {
    const limite = new Date(this.reloj.ahora().getTime() - MS_HASTA_ELIMINAR_LO_BORRADO);
    await this.tareas.eliminarLasBorradasAntesDe(limite);
    for (const serie of await this.tareas.buscarLasBorradasConDias(limite)) {
      const vacios = cifrarTextos(SIN_TEXTOS, serie, this.entorno.CLAVES_DE_CIFRADO);
      await this.tareas.cambiarTextosDeLaBorrada(serie, limite, vacios);
    }
  }
}
