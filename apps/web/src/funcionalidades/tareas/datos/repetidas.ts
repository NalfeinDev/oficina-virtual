import { sumarDias } from '@oficina/contratos/comun/dias';
import { juntarId, separarId } from '@oficina/contratos/tareas/id-de-tarea';
import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import type { Tarea } from '../tarea';
import { buscarElDiaQueToca, calcularSiguienteVez } from './en-que-dia-toca';

export function leerTareas({ tareas, diasBorrados }: Tareas, hoy: string): Tarea[] {
  const series = new Map(tareas.filter(({ repeticion }) => repeticion).map((una) => [una.id, una]));
  const deCadaSerie = Map.groupBy(tareas.filter(esDeUnaDe(series)), ({ id }) => leerLaSerie(id));
  const borrados = Map.groupBy(diasBorrados, ({ id }) => leerLaSerie(id));

  return tareas.flatMap((tarea) => {
    if (esDeUnaDe(series)(tarea)) return [];
    if (!tarea.repeticion) return [tarea];
    const suyas = deCadaSerie.get(tarea.id) ?? [];
    const sinDias = [...suyas, ...(borrados.get(tarea.id) ?? [])].flatMap(
      ({ id }) => separarId(id).dia ?? [],
    );
    const serie = { ...tarea, sinDias };
    const dia = buscarElDiaQueToca(serie, hoy);
    return [
      ...suyas.map((una) => (una.hechaEl ? ponerComoSeRepite(una, serie) : una)),
      ...(dia ? [{ ...serie, id: juntarId(tarea.id, dia), dia }] : []),
    ];
  });
}

export function desplegarRepetidas(tareas: Tarea[], desde: string, hasta: string): Tarea[] {
  return tareas.flatMap((tarea) => [tarea, ...listarVeces(tarea, desde, hasta)]);
}

export function buscarTarea(tareas: Tarea[], id: string): Tarea | undefined {
  const suelta = tareas.find((tarea) => tarea.id === id);
  if (suelta) return suelta;
  const { serie, dia } = separarId(id);
  const laSerie = tareas.find((una) => esLaQueSigue(una) && leerLaSerie(una.id) === serie);
  if (dia && !laSerie) return tareas.find((tarea) => tarea.id === serie);
  if (!laSerie || !dia) return laSerie;
  return desplegarRepetidas([laSerie], dia, dia).find((tarea) => tarea.id === id);
}

export function leerLaSerie(id: string): string {
  return separarId(id).serie;
}

function esDeUnaDe(series: ReadonlyMap<string, TareaGuardada>) {
  return ({ id }: TareaGuardada) => separarId(id).dia !== undefined && series.has(leerLaSerie(id));
}

function esLaQueSigue({ repeticion, hechaEl }: Tarea): boolean {
  return repeticion !== undefined && !hechaEl;
}

function ponerComoSeRepite(hecha: TareaGuardada, { repeticion, pauta, repiteDesde }: Tarea): Tarea {
  return { ...hecha, repeticion, pauta, repiteDesde };
}

function listarVeces(tarea: Tarea, desde: string, hasta: string): Tarea[] {
  if (!esLaQueSigue(tarea) || !tarea.dia) return [];
  const vispera = sumarDias(desde, -1);
  const veces: Tarea[] = [];
  let dia = calcularSiguienteVez(tarea, tarea.dia > vispera ? tarea.dia : vispera);
  while (dia && dia <= hasta) {
    veces.push({ ...tarea, id: juntarId(leerLaSerie(tarea.id), dia), dia });
    dia = calcularSiguienteVez(tarea, dia);
  }
  return veces;
}
