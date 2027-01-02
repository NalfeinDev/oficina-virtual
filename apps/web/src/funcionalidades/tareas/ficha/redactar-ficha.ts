import { redactarDuracion, redactarTramo, ponerArticulo } from '../../../compartido/fechas/horas';
import {
  redactarCuantoFalta,
  redactarDiaLargo,
  redactarFechaEntera,
  redactarFechaPasada,
  redactarLosDias,
  redactarParaCuando,
} from '../../../compartido/fechas/redactar-dia';
import { contarDiasEntre, separarDia } from '../../../compartido/fechas/dias';
import { calcularSiguienteVez } from '../datos/repetidas';
import { type Repeticion, type Tarea, TEXTOS_DE_LA_REPETICION } from '../tarea';

export function contarCuando({ dia, hora, duracion }: Tarea): string {
  if (!dia) return 'Algún día';
  const fecha = redactarFechaEntera(dia);
  if (!hora) return fecha;
  return `${fecha}, ${duracion ? `de ${redactarTramo(hora, duracion)}` : `a ${ponerArticulo(hora)}`}`;
}

export function contarCuantoFalta({ dia, duracion }: Tarea, hoy: string): string {
  return [duracion && redactarDuracion(duracion), dia && redactarCuantoFalta(dia, hoy)]
    .filter(Boolean)
    .join(', ');
}

export function contarCadaCuantoSeRepite(repeticion: Repeticion, dia: string): string {
  const cuales = {
    dia: '',
    semana: `, ${redactarLosDias(dia)}`,
    mes: `, el día ${separarDia(dia).numero}`,
  };
  return `${TEXTOS_DE_LA_REPETICION[repeticion]}${cuales[repeticion]}`;
}

export function contarLaProximaVez(tarea: Tarea, hoy: string): string | undefined {
  const proxima = tarea.dia && calcularSiguienteVez(tarea, tarea.dia);
  return proxima && `La próxima, ${redactarDiaLargo(proxima, hoy).toLowerCase()}`;
}

export function contarDeDondeViene({ apuntadaEl, estabaPara }: Tarea, hoy: string): string {
  const esReciente = contarDiasEntre(apuntadaEl, hoy) <= 1;
  const cuando = esReciente
    ? redactarParaCuando(apuntadaEl, hoy)
    : redactarFechaPasada(apuntadaEl, hoy);
  const antes = estabaPara ? ` Estaba para ${redactarParaCuando(estabaPara, hoy)}.` : '';
  return `La apuntaste ${cuando}.${antes}`;
}
