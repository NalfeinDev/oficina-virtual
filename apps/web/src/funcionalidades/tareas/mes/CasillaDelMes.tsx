import { cn } from 'cn';

import { separarDia } from '../../../compartido/fechas/dias';
import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import { nombrarTarea } from '../contar-tarea';
import { Puntos } from '../dia/Puntos';
import { ILUMINADO, useCaer } from '../mover/useCaer';
import type { Tarea } from '../tarea';
import { TareaDelMes } from './TareaDelMes';

const TAREAS_A_LA_VISTA = 3;

interface PropiedadesCasillaDelMes {
  dia: string;
  tareas: Tarea[];
  esHoy: boolean;
  esDeOtroMes: boolean;
  estaElegido: boolean;
  alElegir: () => void;
}

export function CasillaDelMes({
  dia,
  tareas,
  esHoy,
  esDeOtroMes,
  estaElegido,
  alElegir,
}: PropiedadesCasillaDelMes) {
  const caida = useCaer<HTMLTableCellElement>(dia);
  const nombres = tareas.map((tarea) => nombrarTarea(tarea, 'coordinacion')).join(', ');
  const ocultas = tareas.length - TAREAS_A_LA_VISTA;

  return (
    <td
      {...caida}
      // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- en una rejilla no todos lo deducen
      role="gridcell"
      tabIndex={estaElegido ? 0 : -1}
      aria-selected={estaElegido}
      aria-current={esHoy ? 'date' : undefined}
      aria-label={`${redactarFechaEntera(dia)}: ${nombres || 'nada'}`}
      className={cn(
        'group cursor-pointer rounded-pequenio border-borde-campo/30 p-1 align-top outline-principal transition-colors hover:bg-principal-suave focus-visible:outline-3 focus-visible:-outline-offset-3 aria-selected:bg-principal-suave lateral:h-32 lateral:border motion-reduce:transition-none',
        ILUMINADO,
      )}
      onClick={alElegir}
    >
      <span
        className={cn(
          'mx-auto grid size-8 place-items-center rounded-full border-2 border-transparent text-base group-aria-selected:bg-principal group-aria-selected:text-superficie group-aria-[current=date]:border-principal lateral:mx-0',
          esDeOtroMes && 'text-tinta-suave',
        )}
      >
        {separarDia(dia).numero}
      </span>
      <span className="flex justify-center py-1 lateral:hidden">
        <Puntos tareas={tareas} />
      </span>
      <ul className="flex flex-col gap-1 pt-1 max-lateral:hidden">
        {tareas.slice(0, TAREAS_A_LA_VISTA).map((tarea) => (
          <TareaDelMes key={tarea.id} tarea={tarea} />
        ))}
        {ocultas > 0 && <li className="px-2 text-detalle text-tinta-suave">{ocultas} más</li>}
      </ul>
    </td>
  );
}
