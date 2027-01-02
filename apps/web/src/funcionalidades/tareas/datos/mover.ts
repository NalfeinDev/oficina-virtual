import { contarDiasEntre, sumarDias } from '@oficina/contratos/comun/dias';
import { buscarDiaDesde, cambiarUnoDeSusDias } from '@oficina/contratos/tareas/repetir';
import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import type { Tarea } from '../tarea';
import { calcularSiguienteVez } from './en-que-dia-toca';
import { poner } from './guardadas';
import {
  abrirSerieDesde,
  cambiarUna,
  correrLosBorrados,
  dejarDeRepetir,
  olvidarLosBorrados,
} from './series';

export type Alcance = 'soloEsta' | 'todas';

export interface Movimiento {
  tarea: Tarea;
  dia: string | undefined;
  alcance: Alcance;
  hoy: string;
}

export function mover(guardadas: Tareas, { tarea, dia, alcance, hoy }: Movimiento): Tareas {
  if (alcance === 'soloEsta') {
    return cambiarUna(guardadas, tarea.id, (una) => cambiarDeDia(una, dia));
  }
  const { guardadas: abiertas, serie } = abrirSerieDesde(guardadas, tarea.id, hoy);
  if (!serie?.dia) return guardadas;
  if (!dia) {
    return olvidarLosBorrados(
      poner(abiertas, { ...dejarDeRepetir(serie), dia: undefined }),
      serie.id,
    );
  }
  const movida = poner(abiertas, moverLaSerie(serie, serie.dia, dia, hoy));
  return correrLosBorrados(movida, serie.id, contarDiasEntre(serie.dia, dia));
}

export function cambiarDeDia(tarea: TareaGuardada, dia: string | undefined): TareaGuardada {
  const primero = tarea.estabaPara ?? tarea.dia;
  return { ...tarea, dia, estabaPara: primero === dia ? undefined : primero };
}

function moverLaSerie(
  serie: TareaGuardada,
  estabaEn: string,
  dia: string,
  hoy: string,
): TareaGuardada {
  const pauta = cambiarUnoDeSusDias(serie.pauta, estabaEn, dia);
  const porSusDias = pauta?.dias ? buscarDiaDesde(estabaEn, pauta.dias) : dia;
  const primera = porSusDias < dia ? porSusDias : dia;
  const movida = { ...serie, dia: primera, repiteDesde: primera, pauta };
  if (primera >= hoy) return movida;
  return { ...movida, dia: calcularSiguienteVez(movida, sumarDias(hoy, -1)) ?? primera };
}
