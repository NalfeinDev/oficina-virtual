import { listarSemana } from '../../../compartido/fechas/dias';
import { pedirLasDelDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { DiaDeLaSemana } from './DiaDeLaSemana';

interface PropiedadesSemana {
  tareas: Tarea[];
  hoy: string;
  elegido: string;
  alElegir: (dia: string) => void;
}

export function Semana({ tareas, hoy, elegido, alElegir }: PropiedadesSemana) {
  return (
    <ul aria-label="La semana" className="grid grid-cols-7">
      {listarSemana(hoy).map((dia) => (
        <DiaDeLaSemana
          key={dia}
          dia={dia}
          hoy={hoy}
          tareas={pedirLasDelDia(tareas, dia)}
          estaElegido={dia === elegido}
          alPulsar={() => alElegir(dia)}
        />
      ))}
    </ul>
  );
}
