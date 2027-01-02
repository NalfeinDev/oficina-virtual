import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';
import { separarId } from '@oficina/contratos/tareas/id-de-tarea';
import { tocaEseDia } from '@oficina/contratos/tareas/repetir';
import type {
  CambiosDeTareas,
  CambiosGuardados,
  TareaGuardada,
  VersionVista,
} from '@oficina/contratos/tareas/tarea';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import type { Tarea as FilaDeTarea } from '../../generado/prisma/client.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { dicenLoMismo, haCambiadoDesdeQueLaVio } from './reglas/comparar-tareas.js';
import { escribirFila, leerDia, leerFila, leerPauta, vaciarElDia } from './reglas/fila-de-tarea.js';
import { type DatosDeLaFila, TareasRepository } from './tareas.repository.js';

export const MAXIMO_DE_TAREAS = 5000;
export const MAXIMO_DE_DIAS_CAMBIADOS = 30_000;

interface Guardado {
  usuariaId: string;
  transaccion: Transaccion;
  filas: Map<string, FilaDeTarea>;
  cambiadas: string[];
  hayNuevas: boolean;
}

@Injectable()
export class GuardarTareasService {
  constructor(
    private readonly tareas: TareasRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  guardar(usuariaId: string, cambios: CambiosDeTareas): Promise<CambiosGuardados> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.tareas.bloquear(usuariaId, transaccion);
      const ids = listarIds(cambios);
      const filas = await this.tareas.buscar(usuariaId, ids, transaccion);
      const guardado: Guardado = {
        usuariaId,
        transaccion,
        filas: new Map(filas.map((fila) => [fila.clave, fila])),
        cambiadas: [],
        hayNuevas: false,
      };

      for (const tarea of cambios.guardar.filter((una) => !esDeUnDia(una))) {
        await this.#guardarEntera(guardado, tarea);
      }
      for (const tarea of cambios.guardar.filter(esDeUnDia)) {
        comprobarQueToca(buscarSerie(guardado, tarea.id), tarea.id);
        await this.#escribir(guardado, tarea);
      }
      for (const vista of cambios.soltar) await this.#soltar(guardado, vista);
      for (const vista of cambios.quitar) await this.#quitar(guardado, vista);

      await this.#comprobarElMaximo(guardado);
      return contarLoGuardado(guardado, cambios);
    });
  }

  async #guardarEntera(guardado: Guardado, tarea: TareaGuardada): Promise<void> {
    const seHaPerdido = tarea.version > 0 && !guardado.filas.has(tarea.id);
    if (seHaPerdido) throw new ErrorDeDominio('NO_ENCONTRADO');
    await this.#escribir(guardado, tarea);
  }

  async #escribir(guardado: Guardado, tarea: TareaGuardada): Promise<void> {
    const existente = guardado.filas.get(tarea.id);
    if (haCambiadoDesdeQueLaVio(existente, tarea) && !this.#yaDiceLoMismo(existente, tarea)) {
      guardado.cambiadas.push(tarea.id);
    }
    const id = existente?.id ?? randomUUID();
    const duenia = { id, usuariaId: guardado.usuariaId };
    const contenido = escribirFila(tarea, duenia, this.entorno.CLAVES_DE_CIFRADO);
    await this.#poner(guardado, tarea.id, { ...contenido, id, borradaEn: null });
  }

  #yaDiceLoMismo(existente: FilaDeTarea | undefined, tarea: TareaGuardada): boolean {
    if (!existente || existente.borradaEn) return false;
    return dicenLoMismo(leerFila(existente, this.entorno.CLAVES_DE_CIFRADO), tarea);
  }

  async #quitar(guardado: Guardado, vista: VersionVista): Promise<void> {
    if (esDeUnDia(vista)) await this.#quitarUnDia(guardado, vista);
    else await this.#quitarEntera(guardado, vista);
  }

  async #quitarEntera(guardado: Guardado, vista: VersionVista): Promise<void> {
    const { usuariaId, transaccion, filas, cambiadas } = guardado;
    const existente = filas.get(vista.id);
    if (!existente) throw new ErrorDeDominio('NO_ENCONTRADO');
    if (existente.borradaEn) return;
    if (haCambiadoDesdeQueLaVio(existente, vista)) cambiadas.push(vista.id);
    const ahora = this.reloj.ahora();
    filas.set(vista.id, await this.tareas.borrar(usuariaId, existente.id, ahora, transaccion));
  }

  async #quitarUnDia(guardado: Guardado, vista: VersionVista): Promise<void> {
    const serie = buscarSerie(guardado, vista.id);
    const existente = guardado.filas.get(vista.id);
    if (existente?.borradaEn) return;
    if (haCambiadoDesdeQueLaVio(existente, vista)) guardado.cambiadas.push(vista.id);
    await this.#poner(guardado, vista.id, {
      ...vaciarElDia(serie),
      id: existente?.id ?? randomUUID(),
      borradaEn: this.reloj.ahora(),
    });
  }

  async #soltar(guardado: Guardado, vista: VersionVista): Promise<void> {
    buscarSerie(guardado, vista.id);
    const existente = guardado.filas.get(vista.id);
    if (!existente) return;
    if (haCambiadoDesdeQueLaVio(existente, vista)) guardado.cambiadas.push(vista.id);
    await this.tareas.soltar(guardado.usuariaId, existente.id, guardado.transaccion);
    guardado.filas.delete(vista.id);
  }

  async #poner(guardado: Guardado, clave: string, datos: DatosDeLaFila): Promise<void> {
    const { usuariaId, transaccion, filas } = guardado;
    const { dia } = separarId(clave);
    const sitio = {
      clave,
      serieId: dia ? buscarSerie(guardado, clave).id : null,
      diaDeLaSerie: dia ? new Date(dia) : null,
    };
    guardado.hayNuevas ||= !filas.has(clave);
    filas.set(clave, await this.tareas.guardar(usuariaId, sitio, datos, transaccion));
  }

  async #comprobarElMaximo({ usuariaId, transaccion, hayNuevas }: Guardado): Promise<void> {
    if (!hayNuevas) return;
    const { tareas, dias } = await this.tareas.contar(usuariaId, transaccion);
    if (tareas > MAXIMO_DE_TAREAS || dias > MAXIMO_DE_DIAS_CAMBIADOS) {
      throw new ErrorDeDominio('DEMASIADAS_TAREAS');
    }
  }
}

function listarIds({ guardar, quitar, soltar }: CambiosDeTareas): string[] {
  const ids = [...guardar, ...quitar, ...soltar].map(({ id }) => id);
  return [...new Set(ids.flatMap((id) => [id, separarId(id).serie]))];
}

function esDeUnDia({ id }: { id: string }): boolean {
  return separarId(id).dia !== undefined;
}

function buscarSerie({ filas }: Guardado, id: string): FilaDeTarea {
  const serie = filas.get(separarId(id).serie);
  if (!serie || serie.borradaEn) throw new ErrorDeDominio('NO_ENCONTRADO');
  return serie;
}

function comprobarQueToca(serie: FilaDeTarea, id: string): void {
  const { dia = '' } = separarId(id);
  const { repeticion, repiteDesde, dia: primero } = serie;
  const toca =
    repeticion &&
    repiteDesde &&
    primero &&
    tocaEseDia(
      {
        dia: leerDia(primero),
        repiteDesde: leerDia(repiteDesde),
        repeticion,
        pauta: leerPauta(serie),
      },
      dia,
    );
  if (!toca) throw new ErrorDeDominio('DATOS_NO_VALIDOS');
}

function contarLoGuardado(
  { filas, cambiadas }: Guardado,
  { guardar, quitar, soltar }: CambiosDeTareas,
): CambiosGuardados {
  const versiones = [...guardar, ...quitar, ...soltar].map(({ id }) => ({
    id,
    version: filas.get(id)?.version ?? 0,
  }));
  return { versiones, cambiadasEnOtroSitio: cambiadas };
}
