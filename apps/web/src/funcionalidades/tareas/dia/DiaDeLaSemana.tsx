import { pedirColor } from '../../../compartido/departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { leerDiaDeLaSemana, separarDia } from '../../../compartido/fechas/dias';
import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import type { Tarea } from '../tarea';

const INICIALES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const PUNTOS_COMO_MUCHO = 3;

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
  const departamentos = [...new Set(tareas.map(({ departamento }) => departamento))];
  const nombres = departamentos.map((id) => FICHAS_DE_DEPARTAMENTOS[id].nombre).join(', ');

  return (
    <li>
      <button
        type="button"
        aria-pressed={estaElegido}
        aria-current={dia === hoy ? 'date' : undefined}
        aria-label={`${redactarFechaEntera(dia)}: ${nombres || 'nada'}`}
        onClick={alPulsar}
        className="group flex w-full cursor-pointer flex-col items-center gap-1 rounded-pequenio border-2 border-transparent py-2 outline-principal transition-colors not-aria-pressed:hover:bg-campo focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-principal aria-pressed:text-superficie aria-[current=date]:border-principal motion-reduce:transition-none"
      >
        <span className="text-detalle text-tinta-suave group-aria-pressed:text-superficie md:text-sm">
          {INICIALES[leerDiaDeLaSemana(dia)]}
        </span>
        <span className="text-base leading-6">{separarDia(dia).numero}</span>
        <span className="flex h-2 gap-1">
          {departamentos.slice(0, PUNTOS_COMO_MUCHO).map((id) => (
            <span
              key={id}
              className="size-2 rounded-full group-aria-pressed:ring-1 group-aria-pressed:ring-superficie"
              style={{ backgroundColor: pedirColor(id) }}
            />
          ))}
        </span>
      </button>
    </li>
  );
}
