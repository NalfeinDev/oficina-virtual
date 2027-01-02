import { cn } from 'cn';
import { use } from 'react';

import { separarDia } from '../../../compartido/fechas/dias';
import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import { Puntos } from '../dia/Puntos';
import { ILUMINADO, useCaer } from '../mover/useCaer';
import type { Tarea } from '../tarea';
import { MasDelDia } from './MasDelDia';
import { TareaDelMes } from './TareaDelMes';

interface PropiedadesCasillaDelMes {
  dia: string;
  tareas: Tarea[];
  esHoy: boolean;
  esDeOtroMes: boolean;
  estaElegido: boolean;
  estaEnFoco: boolean;
  esPequenio: boolean;
  lineas: number;
  sePuedeElegir: boolean;
  alElegir: () => void;
}

export function CasillaDelMes({
  dia,
  tareas,
  esHoy,
  esDeOtroMes,
  estaElegido,
  estaEnFoco,
  esPequenio,
  lineas,
  sePuedeElegir,
  alElegir,
}: PropiedadesCasillaDelMes) {
  const { departamento, chocan } = use(ContextoDelPanel);
  const caida = useCaer<HTMLTableCellElement>(dia);
  const nombres = tareas
    .map(
      (tarea) => `${nombrarTarea(tarea, departamento)}${chocan?.has(tarea.id) ? ' (choca)' : ''}`,
    )
    .join(', ');
  const aLaVista = tareas.length > lineas ? tareas.slice(0, lineas - 1) : tareas;
  const ocultas = tareas.slice(aLaVista.length);

  return (
    <td
      {...caida}
      // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- en una rejilla no todos lo deducen
      role="gridcell"
      tabIndex={estaEnFoco ? 0 : -1}
      aria-selected={estaElegido}
      aria-disabled={!sePuedeElegir || undefined}
      aria-current={esHoy ? 'date' : undefined}
      aria-label={`${redactarFechaEntera(dia)}: ${nombres || 'nada'}`}
      className={cn(
        'group cursor-pointer rounded-pequenio border-borde-campo/30 p-1 align-top outline-principal transition-colors hover:bg-principal-suave focus-visible:outline-3 focus-visible:-outline-offset-3 aria-selected:bg-principal-suave aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:bg-transparent motion-reduce:transition-none',
        !esPequenio &&
          'lateral:-mr-px lateral:-mb-px lateral:min-h-0 lateral:min-w-0 lateral:overflow-hidden lateral:rounded-none lateral:border',
        ILUMINADO,
      )}
      onClick={() => sePuedeElegir && alElegir()}
      onKeyDown={(evento) => {
        if (evento.key !== 'Enter' && evento.key !== ' ') return;
        evento.preventDefault();
        if (sePuedeElegir) alElegir();
      }}
    >
      <span
        className={cn(
          'mx-auto grid size-8 place-items-center rounded-full border-2 border-transparent text-base group-aria-selected:bg-principal group-aria-selected:text-superficie group-aria-[current=date]:border-principal',
          !esPequenio && 'lateral:mx-0',
          esDeOtroMes && 'text-tinta-suave',
        )}
      >
        {separarDia(dia).numero}
      </span>
      <span className={cn('flex justify-center py-1', !esPequenio && 'lateral:hidden')}>
        <Puntos tareas={tareas} />
      </span>
      {!esPequenio && (
        <ul className="flex flex-col gap-1 pt-1 max-lateral:hidden">
          {aLaVista.map((tarea) => (
            <TareaDelMes key={tarea.id} tarea={tarea} />
          ))}
          {ocultas.length > 0 && (
            <li>
              <MasDelDia dia={dia} tareas={ocultas} />
            </li>
          )}
        </ul>
      )}
    </td>
  );
}
