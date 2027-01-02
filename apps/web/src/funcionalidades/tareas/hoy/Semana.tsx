import { useState } from 'react';

import { listarSemana } from '../../../compartido/fechas/dias';
import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { Grupo } from '../../../compartido/filas/Grupo';
import { pedirLasDelDia } from '../datos/repartir';
import { ListaDeTareas } from '../lista/ListaDeTareas';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { DiaDeLaSemana } from './DiaDeLaSemana';

export function Semana({ tareas, hoy }: { tareas: Tarea[]; hoy: string }) {
  const [elegido, setElegido] = useState<string>();

  return (
    <Grupo titulo="La semana">
      <ul className="grid grid-cols-7 px-2">
        {listarSemana(hoy).map((dia) => (
          <DiaDeLaSemana
            key={dia}
            dia={dia}
            hoy={hoy}
            tareas={pedirLasDelDia(tareas, dia)}
            estaElegido={dia === elegido}
            alPulsar={() => setElegido(dia === elegido ? undefined : dia)}
          />
        ))}
      </ul>
      {elegido && <ElDiaElegido dia={elegido} hoy={hoy} tareas={pedirLasDelDia(tareas, elegido)} />}
    </Grupo>
  );
}

interface PropiedadesElDiaElegido {
  dia: string;
  hoy: string;
  tareas: Tarea[];
}

function ElDiaElegido({ dia, hoy, tareas }: PropiedadesElDiaElegido) {
  const titulo = redactarDiaLargo(dia, hoy);

  return (
    <section aria-label={titulo} className="flex flex-col gap-2 pt-2">
      <p className="px-4 text-sm text-tinta-suave">{titulo}</p>
      {tareas.length > 0 && <ListaDeTareas tareas={tareas} />}
      {tareas.length === 0 && dia >= hoy && <Vacio hueco="diaLibre" />}
      {tareas.length === 0 && dia < hoy && (
        <p className="px-4 text-base leading-6">Ese día no dejaste nada apuntado.</p>
      )}
    </section>
  );
}
