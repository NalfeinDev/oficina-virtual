import { sumarMinutos } from '../../../compartido/fechas/horas';
import { BotonDeCuando } from '../mover/BotonDeCuando';
import type { Tarea } from '../tarea';

export function Hora({ tarea }: { tarea: Tarea }) {
  const { hechaEl, hechaALas } = tarea;
  const hora = hechaEl ? hechaALas : tarea.hora;
  const duracion = hechaEl ? undefined : tarea.duracion;

  return (
    <BotonDeCuando
      tarea={tarea}
      className="-ml-1 flex min-h-8 w-12 shrink-0 flex-col justify-center px-1 tabular-nums"
    >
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
    </BotonDeCuando>
  );
}
