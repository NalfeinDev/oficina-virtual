import { use, useEffect, useRef } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { DialogClose, DialogTitle } from '../../../compartido/interfaz/dialog';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Alcance } from '../datos/mover';
import type { Tarea } from '../tarea';

interface PropiedadesSoloEstaOTodas {
  tarea: Tarea;
  alElegir: (alcance: Alcance) => void;
}

export function SoloEstaOTodas({ tarea, alElegir }: PropiedadesSoloEstaOTodas) {
  const { departamento } = use(ContextoDelPanel);
  const primero = useRef<HTMLButtonElement>(null);
  useEffect(() => primero.current?.focus(), []);

  return (
    <>
      <DialogTitle>¿Solo esta o todas?</DialogTitle>
      <p>{nombrarTarea(tarea, departamento)} se repite.</p>
      <Button ref={primero} onClick={() => alElegir('soloEsta')}>
        Solo esta
      </Button>
      <div className="flex justify-between">
        <Button variant="ligero" size="accion" onClick={() => alElegir('todas')}>
          Todas
        </Button>
        <DialogClose render={<Button variant="ligero" size="accion" />}>Cancelar</DialogClose>
      </div>
    </>
  );
}
