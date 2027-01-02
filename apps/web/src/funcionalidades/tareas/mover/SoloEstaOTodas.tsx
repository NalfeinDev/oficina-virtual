import { use } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';

interface PropiedadesSoloEstaOTodas {
  tarea: Tarea;
  alElegir: (alcance: Alcance) => void;
  alCancelar: () => void;
}

export function SoloEstaOTodas({ tarea, alElegir, alCancelar }: PropiedadesSoloEstaOTodas) {
  const { departamento } = use(ContextoDelPanel);

  return (
    <>
      <h2 className="text-xl leading-6 font-extrabold">¿Solo esta o todas?</h2>
      <p>{nombrarTarea(tarea, departamento)} se repite.</p>
      <Button onClick={() => alElegir('soloEsta')}>Solo esta</Button>
      <div className="flex justify-between">
        <Button variant="ligero" size="accion" onClick={() => alElegir('todas')}>
          Todas
        </Button>
        <Button variant="ligero" size="accion" onClick={alCancelar}>
          Cancelar
        </Button>
      </div>
    </>
  );
}
