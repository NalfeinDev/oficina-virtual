import {
  contarDiasEntre,
  separarDia,
  sumarDias,
  sumarMeses,
} from '../../../compartido/fechas/dias';
import type { Repeticion } from '../tarea';

const DIAS_ENTRE_VECES = { dia: 1, semana: 7 };
const MESES_DE_UN_ANIO = 12;

export function calcularSiguiente(
  desde: string,
  repeticion: Repeticion,
  despuesDe: string,
): string {
  if (repeticion === 'mes') return calcularSiguienteMes(desde, despuesDe);
  const cada = DIAS_ENTRE_VECES[repeticion];
  const veces = Math.floor(contarDiasEntre(desde, despuesDe) / cada) + 1;
  return sumarDias(desde, Math.max(veces, 1) * cada);
}

function calcularSiguienteMes(desde: string, despuesDe: string): string {
  const inicio = separarDia(desde);
  const limite = separarDia(despuesDe);
  const meses = (limite.anio - inicio.anio) * MESES_DE_UN_ANIO + limite.mes - inicio.mes;
  const enEseMes = sumarMeses(desde, Math.max(meses, 1));
  return enEseMes > despuesDe ? enEseMes : sumarMeses(desde, meses + 1);
}
