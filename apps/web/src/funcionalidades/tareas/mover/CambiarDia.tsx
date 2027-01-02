import { use, useState } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { DialogTitle } from '../../../compartido/interfaz/dialog';
import { ElegirDia } from '../apuntar/ElegirDia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Tarea } from '../tarea';
import type { Destino } from './SoloEstaOTodas';

interface PropiedadesCambiarDia {
  tarea: Tarea;
  hoy: string;
  alElegir: (destino: Destino) => void;
}

export function CambiarDia({ tarea, hoy, alElegir }: PropiedadesCambiarDia) {
  const { departamento } = use(ContextoDelPanel);
  const [escrito, setEscrito] = useState(tarea.dia);
  const sirve = escrito !== undefined && escrito >= hoy && escrito !== tarea.dia;

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(evento) => {
        evento.preventDefault();
        if (sirve) alElegir({ tarea, dia: escrito });
      }}
    >
      <DialogTitle>Cambiar día</DialogTitle>
      <p>{nombrarTarea(tarea, departamento)}</p>
      <ElegirDia
        dia={escrito}
        hoy={hoy}
        alElegir={({ dia }) => alElegir({ tarea, dia })}
        alEscribir={({ dia }) => setEscrito(dia)}
      />
      <Button type="submit" disabled={!sirve}>
        Cambiar
      </Button>
    </form>
  );
}
