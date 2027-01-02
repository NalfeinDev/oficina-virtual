import {
  redactarDiaLargo,
  redactarFechaPasada,
  redactarParaCuando,
} from '../../../compartido/fechas/redactar-dia';
import { contarDiasEntre } from '@oficina/contratos/comun/dias';
import { calcularSiguienteVez } from '../datos/en-que-dia-toca';
import type { Tarea } from '../tarea';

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
