import { cn } from 'cn';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { leerDiaDeLaSemana, separarDia } from '@oficina/contratos/comun/dias';
import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import { ILUMINADO, useCaer } from '../mover/useCaer';
import type { Tarea } from '../tarea';
import { Puntos } from './Puntos';

const INICIALES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

interface PropiedadesDiaDeLaSemana {
  dia: string;
  hoy: string;
  tareas: Tarea[];
  estaElegido: boolean;
  alPulsar: () => void;
}

export function DiaDeLaSemana({
  dia,
  hoy,
  tareas,
  estaElegido,
  alPulsar,
}: PropiedadesDiaDeLaSemana) {
  const caida = useCaer<HTMLButtonElement>(dia);
  const departamentos = [...new Set(tareas.map(({ departamento }) => departamento))];
  const nombres = departamentos.map((id) => FICHAS_DE_DEPARTAMENTOS[id].nombre).join(', ');

  return (
    <li>
      <button
        {...caida}
        type="button"
        aria-pressed={estaElegido}
        aria-current={dia === hoy ? 'date' : undefined}
        onClick={alPulsar}
        className={cn(
          'group relative flex w-full cursor-pointer flex-col items-center gap-1 rounded-pequenio border-2 border-transparent py-2 lateral:py-1 outline-principal transition-colors not-aria-pressed:hover:bg-campo-encima focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-principal aria-pressed:text-superficie aria-[current=date]:border-principal motion-reduce:transition-none',
          ILUMINADO,
        )}
      >
        <span className="sr-only">{`${redactarFechaEntera(dia)}: ${nombres || 'nada'}`}</span>
        <span
          aria-hidden
          className="text-detalle text-tinta-suave group-aria-pressed:text-superficie md:text-sm"
        >
          {INICIALES[leerDiaDeLaSemana(dia)]}
        </span>
        <span aria-hidden className="text-base leading-6">
          {separarDia(dia).numero}
        </span>
        <Puntos tareas={tareas} />
      </button>
    </li>
  );
}
