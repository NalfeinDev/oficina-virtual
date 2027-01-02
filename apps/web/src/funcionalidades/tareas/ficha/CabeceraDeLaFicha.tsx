import { ArrowLeft } from 'lucide-react';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';
import { BotonDeHecha } from '../dia/BotonDeHecha';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { CampoQueSeGuarda } from './CampoQueSeGuarda';
import { Guardado } from './Guardado';

export function CabeceraDeLaFicha({ tarea }: { tarea: Tarea }) {
  const { alVolver, alCorregir } = use(ContextoDeMover);

  return (
    <header
      className="sobre-color flex shrink-0 flex-col gap-2 p-4 pt-2 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: pedirColorSuave(tarea.departamento) }}
    >
      <div className="-ml-4 flex items-center">
        <Button variant="suave" size="icono" aria-label="Volver a la lista" onClick={alVolver}>
          <ArrowLeft aria-hidden className="size-5" />
        </Button>
        <Guardado tarea={tarea} />
      </div>
      <div className="flex items-start gap-4">
        <Retrato de={tarea.departamento} tamanio="destacado" />
        <div className="min-w-0 grow py-1">
          <h2 className="sr-only">{tarea.texto}</h2>
          <CampoQueSeGuarda
            key={tarea.texto}
            esDeUnaLinea
            aria-label="Qué hay que hacer"
            className="text-xl leading-6 font-extrabold"
            valor={tarea.texto}
            alGuardar={(texto) => alCorregir(tarea, { texto })}
          />
        </div>
        <BotonDeHecha tarea={tarea} />
      </div>
    </header>
  );
}
