import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { pedirColor } from '../../../compartido/departamentos/colores';
import { leerDiaDeLaSemana, separarDia } from '../../../compartido/fechas/dias';
import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import type { Tarea } from '../tarea';

const INICIALES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const PUNTOS_QUE_CABEN = 6;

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
        className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-pequenio border-2 border-transparent py-2 outline-principal hover:bg-campo focus-visible:outline-3 focus-visible:-outline-offset-3 aria-pressed:bg-principal-suave aria-[current=date]:border-principal"
      >
        <span className="text-detalle text-tinta-suave md:text-sm">
          {INICIALES[leerDiaDeLaSemana(dia)]}
        </span>
        <span className="text-base leading-6">{separarDia(dia).numero}</span>
        <span className="flex h-6 w-8 flex-wrap content-start justify-center gap-1">
          {departamentos.slice(0, PUNTOS_QUE_CABEN).map((id) => (
            <span
              key={id}
              className="size-2 rounded-full"
              style={{ backgroundColor: pedirColor(id) }}
            />
          ))}
        </span>
      </button>
    </li>
  );
}
