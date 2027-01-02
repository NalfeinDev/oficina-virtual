import { sumarDias } from '../../../compartido/fechas/dias';
import type { Tarea } from '../tarea';
import { calcularSiguiente } from './repetir';

const ENTRE_LA_SERIE_Y_SU_DIA = '@';
const SU_DIA = /@.*$/;

export function desplegarRepetidas(tareas: Tarea[], desde: string, hasta: string): Tarea[] {
  return tareas.flatMap((tarea) => [tarea, ...listarVeces(tarea, desde, hasta)]);
}

export function buscarTarea(tareas: Tarea[], id: string): Tarea | undefined {
  const dia = id.split(ENTRE_LA_SERIE_Y_SU_DIA)[1];
  const suelta = tareas.find((tarea) => tarea.id === id);
  if (suelta || !dia) return suelta;
  const serie = tareas.filter((tarea) => tarea.id === leerLaSerie(id));
  return desplegarRepetidas(serie, dia, dia).find((tarea) => tarea.id === id);
}

export function calcularSiguienteVez(tarea: Tarea, despuesDe: string): string | undefined {
  const { repeticion, repiteDesde, sinDias, pauta } = tarea;
  if (!repeticion || !repiteDesde) return undefined;
  const siguiente = calcularSiguiente(repiteDesde, repeticion, despuesDe, pauta);
  if (pauta?.hasta && siguiente > pauta.hasta) return undefined;
  return sinDias.includes(siguiente) ? calcularSiguienteVez(tarea, siguiente) : siguiente;
}

export function separarDeLaSerie(tareas: Tarea[], id: string): Tarea[] {
  const deLaSerie = leerLaSerie(id);
  const dia = id.slice(deLaSerie.length + ENTRE_LA_SERIE_Y_SU_DIA.length);
  if (!dia || tareas.some((tarea) => tarea.id === id)) return tareas;
  return tareas.flatMap((tarea) =>
    tarea.id === deLaSerie
      ? [
          { ...tarea, sinDias: [...tarea.sinDias, dia] },
          { ...tarea, id, dia, repeticion: undefined, repiteDesde: undefined, vieneDe: undefined },
        ]
      : [tarea],
  );
}

export function abrirSerieDesde(tareas: Tarea[], id: string): { tareas: Tarea[]; id: string } {
  const [laSerie, dia] = id.split(ENTRE_LA_SERIE_Y_SU_DIA);
  if (!dia || tareas.some((tarea) => tarea.id === id)) return { tareas, id };
  const nuevo = crypto.randomUUID();
  return {
    id: nuevo,
    tareas: tareas.flatMap((tarea) =>
      tarea.id === laSerie
        ? [
            { ...tarea, pauta: { ...tarea.pauta, hasta: sumarDias(dia, -1) } },
            { ...tarea, id: nuevo, dia, vieneDe: undefined, estabaPara: undefined },
          ]
        : [tarea],
    ),
  };
}

export function sacarDeLaSerie(tareas: Tarea[], id: string, hoy: string): Tarea[] {
  return separarDeLaSerie(tareas, id).flatMap((una) => {
    const siguiente =
      una.id === id && !una.hechaEl && una.dia
        ? calcularSiguienteVez(una, una.dia > hoy ? una.dia : hoy)
        : undefined;
    if (!siguiente) return [una];
    return [
      { ...una, repeticion: undefined, repiteDesde: undefined, vieneDe: undefined },
      { ...una, id: crypto.randomUUID(), dia: siguiente, estabaPara: undefined },
    ];
  });
}

export function leerLaSerie(id: string): string {
  return id.replace(SU_DIA, '');
}

function listarVeces(tarea: Tarea, desde: string, hasta: string): Tarea[] {
  if (tarea.hechaEl || !tarea.dia) return [];
  const vispera = sumarDias(desde, -1);
  const veces: Tarea[] = [];
  let dia = calcularSiguienteVez(tarea, tarea.dia > vispera ? tarea.dia : vispera);
  while (dia && dia <= hasta) {
    const id = [tarea.id, dia].join(ENTRE_LA_SERIE_Y_SU_DIA);
    veces.push({ ...tarea, id, dia, estabaPara: undefined });
    dia = calcularSiguienteVez(tarea, dia);
  }
  return veces;
}
