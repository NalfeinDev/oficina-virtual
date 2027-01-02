import { sumarMinutos } from '../../../compartido/fechas/horas';
import type { Tarea } from '../tarea';

export function Hora({ tarea: { hora, duracion } }: { tarea: Tarea }) {
  return (
    <span className="flex w-10 shrink-0 flex-col tabular-nums">
      {hora ? (
        <span className="text-sm leading-5">{hora}</span>
      ) : (
        <>
          <span aria-hidden className="text-tinta-suave">
            –
          </span>
          <span className="sr-only">sin hora</span>
        </>
      )}
      {hora && duracion && (
        <span className="text-detalle text-tinta-suave">
          <span className="sr-only">a </span>
          {sumarMinutos(hora, duracion)}
        </span>
      )}
    </span>
  );
}
