import { contarDiasEntre, type Momento, sumarDias } from '@oficina/contratos/comun/dias';
import { escribirHora, MINUTOS_DE_UN_DIA, pasarAMinutos } from '@oficina/contratos/comun/horas';
import { desplegarRepetidas, leerLaSerie } from '../datos/repetidas';
import type { Tarea } from '../tarea';

const MINUTOS_SIN_HORA_DE_FIN = 30;
const DIAS_QUE_SE_MIRAN = 31;

export interface Choque {
  con: Tarea;
  dia: string;
  mejorHora: string | undefined;
}

interface Tramo {
  tarea: Tarea;
  dia: string;
  empieza: number;
  acaba: number;
}

export function buscarChoque(tareas: Tarea[], id: string, ahora: Momento): Choque | undefined {
  const propia =
    tareas.find((tarea) => tarea.id === id) ?? tareas.find((tarea) => sigueLaSerieDe(tarea, id));
  if (!propia?.dia || propia.dia < ahora.dia) return undefined;
  const hasta = sumarDias(propia.dia, propia.repeticion ? DIAS_QUE_SE_MIRAN : 0);
  const otras = listarTramos(
    ahora.dia,
    desplegarRepetidas(
      tareas.filter((tarea) => tarea !== propia),
      sumarDias(propia.dia, -1),
      sumarDias(hasta, 1),
    ),
  );
  for (const tramo of listarTramos(ahora.dia, desplegarRepetidas([propia], propia.dia, hasta))) {
    const otra = otras.find((una) => sePisan(una, tramo));
    if (otra)
      return { con: otra.tarea, dia: tramo.dia, mejorHora: buscarHueco(tramo, otras, ahora) };
  }
  return undefined;
}

export function buscarChoqueDeSuDia(
  tareas: Tarea[],
  tarea: Tarea,
  ahora: Momento,
): Choque | undefined {
  const lasDemas = tareas.filter((una) => una.id !== tarea.id && !sigueLaSerieDe(una, tarea.id));
  return buscarChoque([...lasDemas, { ...tarea, repeticion: undefined }], tarea.id, ahora);
}

export function listarLasQueChocan(tareas: Tarea[], hoy: string): ReadonlySet<string> {
  const tramos = listarTramos(hoy, tareas);
  const chocan = new Set<string>();
  for (const [posicion, tramo] of tramos.entries()) {
    for (const otro of tramos.slice(posicion + 1)) {
      if (otro.empieza >= tramo.acaba) break;
      chocan.add(tramo.tarea.id).add(otro.tarea.id);
    }
  }
  return chocan;
}

function sigueLaSerieDe({ id, repeticion, hechaEl }: Tarea, otra: string): boolean {
  return repeticion !== undefined && !hechaEl && leerLaSerie(id) === leerLaSerie(otra);
}

function buscarHueco(tramo: Tramo, otras: Tramo[], ahora: Momento): string | undefined {
  const duracion = tramo.acaba - tramo.empieza;
  const medianoche = contarDiasEntre(ahora.dia, tramo.dia) * MINUTOS_DE_UN_DIA;
  const desde = Math.max(medianoche, pasarAMinutos(ahora.hora));
  const alejarse = (empieza: number) => Math.abs(empieza - tramo.empieza);
  const [mejor] = otras
    .flatMap(({ empieza, acaba }) => [acaba, empieza - duracion])
    .filter((empieza) => empieza >= desde && empieza < medianoche + MINUTOS_DE_UN_DIA)
    .filter((empieza) => !otras.some((una) => sePisan(una, { empieza, acaba: empieza + duracion })))
    .toSorted((uno, otro) => alejarse(uno) - alejarse(otro) || otro - uno);
  return mejor === undefined ? undefined : escribirHora(mejor);
}

function listarTramos(hoy: string, tareas: Tarea[]): Tramo[] {
  return tareas
    .flatMap((tarea) => {
      const { dia, hora, duracion = MINUTOS_SIN_HORA_DE_FIN, hechaEl } = tarea;
      if (!dia || !hora || hechaEl) return [];
      const empieza = contarDiasEntre(hoy, dia) * MINUTOS_DE_UN_DIA + pasarAMinutos(hora);
      return [{ tarea, dia, empieza, acaba: empieza + duracion }];
    })
    .toSorted((uno, otro) => uno.empieza - otro.empieza);
}

type Intervalo = Pick<Tramo, 'empieza' | 'acaba'>;

function sePisan(uno: Intervalo, otro: Intervalo): boolean {
  return uno.empieza < otro.acaba && otro.empieza < uno.acaba;
}
