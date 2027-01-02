import { ArrowLeft } from 'lucide-react';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';
import { BotonDeHecha } from '../dia/BotonDeHecha';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';

export function CabeceraDeLaFicha({ tarea }: { tarea: Tarea }) {
  const { alVolver } = use(ContextoDeMover);

  return (
    <header
      className="sobre-color flex shrink-0 flex-col gap-2 p-4 pt-2 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      <div className="-ml-4 flex items-center">
        <Button variant="suave" size="icono" aria-label="Volver a la lista" onClick={alVolver}>
          <ArrowLeft aria-hidden className="size-5" />
        </Button>
      </div>
      <div className="flex items-start gap-4">
        <Retrato de={tarea.departamento} tamanio="destacado" />
        <h2 className="min-w-0 grow py-2 text-xl leading-7 font-extrabold wrap-anywhere">
          {tarea.texto}
        </h2>
        <BotonDeHecha tarea={tarea} />
      </div>
    </header>
  );
}
