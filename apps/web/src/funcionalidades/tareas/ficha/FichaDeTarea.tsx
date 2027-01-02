import { X } from 'lucide-react';
import { use, useState } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { LoEntendido } from '../apuntar/LoEntendido';
import { AvisoDeChoque } from '../choques/AvisoDeChoque';
import { buscarChoque } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { MAXIMO_DE_LAS_NOTAS, type Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas } from '../tareas.consultas';
import { TextoQueCrece } from './TextoQueCrece';

interface PropiedadesFichaDeTarea {
  tarea: Tarea;
  alCambiarDia: () => void;
  alBorrar: () => void;
  alCerrar: () => void;
}

export function FichaDeTarea({ tarea, alCambiarDia, alBorrar, alCerrar }: PropiedadesFichaDeTarea) {
  const { hoy, hora, alMarcar } = use(ContextoDelPanel);
  const { corregir } = useCambiosDeTareas();
  const [texto, setTexto] = useState(tarea.texto);
  const [choqueAceptado, setChoqueAceptado] = useState<string>();
  const cuando = `${tarea.hora}, ${tarea.duracion}`;
  const choque = buscarChoque(useTareas(), tarea.id, { dia: hoy, hora });
  const estaHecha = tarea.hechaEl !== undefined;

  return (
    <>
      <div className="flex items-start gap-2">
        <div className="min-w-0 grow">
          <TextoQueCrece
            aria-label="Qué hay que hacer"
            className="text-xl leading-6 font-extrabold"
            value={texto}
            onChange={({ target }) => {
              const nuevo = target.value.replaceAll('\n', ' ');
              setTexto(nuevo);
              if (nuevo.trim()) corregir(tarea.id, { texto: nuevo.trim() });
            }}
            onBlur={() => setTexto(tarea.texto)}
          />
          <TextoQueCrece
            aria-label="Notas"
            placeholder="Añadir una nota"
            maxLength={MAXIMO_DE_LAS_NOTAS}
            className="text-base leading-6"
            value={tarea.notas}
            onChange={({ target }) => corregir(tarea.id, { notas: target.value })}
          />
        </div>
        <Button
          variant="suave"
          size="icono"
          className="-mt-1 -mr-2"
          aria-label="Cerrar"
          onClick={alCerrar}
        >
          <X aria-hidden className="size-5" />
        </Button>
      </div>
      {!estaHecha && (
        <LoEntendido
          nueva={tarea}
          hoy={hoy}
          alCorregir={(cambio) => corregir(tarea.id, cambio)}
          alPulsarElDia={alCambiarDia}
        />
      )}
      {choque && choqueAceptado !== cuando && (
        <AvisoDeChoque
          choque={choque}
          tarea={tarea}
          hoy={hoy}
          alDejarla={() => setChoqueAceptado(cuando)}
          alCambiarLaHora={(nueva) => corregir(tarea.id, { hora: nueva })}
        />
      )}
      {tarea.repeticion && !estaHecha && (
        <p className="text-sm text-tinta-suave">
          Se repite. Lo que cambies aquí vale para todas; el día, para las que elijas.
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button
          className="grow"
          onClick={() => {
            alMarcar(tarea);
            alCerrar();
          }}
        >
          {estaHecha ? 'Volver a pendiente' : 'Hecha'}
        </Button>
        <Button variant="ligero" size="accion" onClick={alBorrar}>
          Borrar
        </Button>
      </div>
    </>
  );
}
