import { ChevronDown } from 'lucide-react';
import { use, useState } from 'react';

import { leerDiaDeLaSemana, sumarDias } from '../../../compartido/fechas/dias';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { ContextoDelPanel } from '../ContextoDelPanel';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas } from '../tareas.consultas';

const DIAS_DE_LA_SEMANA = 7;

export function DejarParaOtroDia({ tarea }: { tarea: Tarea }) {
  const { hoy } = use(ContextoDelPanel);
  const { dejarPara } = useCambiosDeTareas();
  const [eligeCuando, setEligeCuando] = useState(false);
  const masAdelante = [
    ['Mañana', sumarDias(hoy, 1)],
    ['La semana que viene', sumarDias(hoy, DIAS_DE_LA_SEMANA - leerDiaDeLaSemana(hoy))],
    ['Algún día', undefined],
  ] as const;

  return (
    <div className="pb-2 pl-8">
      <Button variant="ligero" size="accion" onClick={() => dejarPara(tarea.id, hoy)}>
        Hoy
      </Button>
      <Button
        variant="ligero"
        size="accion"
        className="group"
        aria-expanded={eligeCuando}
        onClick={() => setEligeCuando(!eligeCuando)}
      >
        Más adelante
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </Button>
      {eligeCuando && (
        <Desplegado>
          <div className="flex flex-wrap">
            {masAdelante.map(([nombre, dia]) => (
              <Button
                key={nombre}
                variant="ligero"
                size="accion"
                onClick={() => dejarPara(tarea.id, dia)}
              >
                {nombre}
              </Button>
            ))}
          </div>
        </Desplegado>
      )}
    </div>
  );
}
