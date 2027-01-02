import { contarDiasEntre, sumarDias } from '../../../compartido/fechas/dias';
import type { Tarea } from '../tarea';
import { buscarDiaDesde, cambiarUnoDeSusDias } from './repetir';
import { abrirSerieDesde, calcularSiguienteVez, sacarDeLaSerie } from './repetidas';

export type Alcance = 'soloEsta' | 'todas';

export interface Movimiento {
  tarea: Tarea;
  dia: string | undefined;
  alcance: Alcance;
  hoy: string;
}

export function mover(tareas: Tarea[], { tarea, dia, alcance, hoy }: Movimiento): Tarea[] {
  if (alcance === 'todas') {
    const serie = abrirSerieDesde(tareas, tarea.id);
    return moverTodas(serie.tareas, { ...tarea, id: serie.id }, dia, hoy);
  }
  return sacarDeLaSerie(tareas, tarea.id, hoy).map((una) =>
    una.id === tarea.id ? cambiarDeDia(una, dia) : una,
  );
}

export function cambiarDeDia(tarea: Tarea, dia: string | undefined): Tarea {
  const primero = tarea.estabaPara ?? tarea.dia;
  return { ...tarea, dia, estabaPara: primero === dia ? undefined : primero };
}

function moverTodas(
  tareas: Tarea[],
  { id, dia: estabaEn }: Tarea,
  dia: string | undefined,
  hoy: string,
): Tarea[] {
  return tareas.map((una) => {
    if (una.id !== id) return una;
    const conOtroNombre = { ...una, id: crypto.randomUUID() };
    if (!dia) return { ...conOtroNombre, dia };
    const corrida = una.dia && estabaEn ? sumarDias(una.dia, contarDiasEntre(estabaEn, dia)) : dia;
    const pauta = cambiarUnoDeSusDias(una.pauta, estabaEn, dia);
    const porSusDias = pauta?.dias ? buscarDiaDesde(una.dia ?? dia, pauta.dias) : corrida;
    const primera = porSusDias < corrida ? porSusDias : corrida;
    const movida = { ...conOtroNombre, dia: primera, repiteDesde: primera, sinDias: [], pauta };
    return primera < hoy
      ? { ...movida, dia: calcularSiguienteVez(movida, sumarDias(hoy, -1)) }
      : movida;
  });
}
