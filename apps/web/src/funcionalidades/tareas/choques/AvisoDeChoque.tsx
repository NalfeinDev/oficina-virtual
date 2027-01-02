import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import { ponerArticulo } from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import { contarChoque } from '../contar-tarea';
import type { Tarea } from '../tarea';
import type { Choque } from './choques';

interface PropiedadesAvisoDeChoque {
  choque: Choque;
  tarea: Tarea;
  hoy: string;
  alDejarla: () => void;
  alCambiarLaHora: (hora: string) => void;
}

export function AvisoDeChoque({
  choque,
  tarea,
  hoy,
  alDejarla,
  alCambiarLaHora,
}: PropiedadesAvisoDeChoque) {
  const { con, dia, mejorHora } = choque;
  const otroDia = dia === tarea.dia ? undefined : redactarParaCuando(dia, hoy);

  return (
    <div className="flex flex-col gap-4 rounded-medio border border-borde-campo bg-superficie p-4">
      <p role="alert" className="text-base leading-6">
        {contarChoque(con, otroDia)}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="contorno" size="opcion" onClick={alDejarla}>
          Dejarla igual
        </Button>
        {mejorHora && (
          <Button variant="contorno" size="opcion" onClick={() => alCambiarLaHora(mejorHora)}>
            Mejor a {ponerArticulo(mejorHora)}
          </Button>
        )}
      </div>
    </div>
  );
}
