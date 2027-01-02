import { type Momento, sumarDias } from '../../../compartido/fechas/dias';
import { MINUTOS_DE_UN_DIA, pasarAMinutos } from '../../../compartido/fechas/horas';
import type { Tarea } from '../tarea';

export function estaEnMarcha({ dia, hora, duracion, hechaEl }: Tarea, ahora: Momento): boolean {
  if (!hora || !duracion || hechaEl) return false;
  const desdeQueEmpezo = contarDesde(dia, ahora) - pasarAMinutos(hora);
  return desdeQueEmpezo >= 0 && desdeQueEmpezo < duracion;
}

function contarDesde(dia: string | undefined, ahora: Momento): number {
  const minutos = pasarAMinutos(ahora.hora);
  if (dia === ahora.dia) return minutos;
  return dia === sumarDias(ahora.dia, -1) ? minutos + MINUTOS_DE_UN_DIA : -1;
}
