import { type RefObject, useRef } from 'react';

import type { Momento } from '../../../compartido/fechas/dias';
import { ponerArticulo } from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import { preguntarPorElChoque } from '../contar-tarea';
import { medirALoAnchoDelPanel } from '../mover/buscar-donde-pegarla';
import { Cajita } from '../mover/Cajita';
import type { Tarea } from '../tarea';
import { contarLoApuntado } from './contar-lo-apuntado';
import { useChoqueDeLaUltima } from './useChoqueDeLaUltima';

const PEQUENIO =
  'relative min-h-8 rounded-pequenio px-1 text-sm after:absolute after:-inset-y-2 after:inset-x-0';

interface PropiedadesUltimaApuntada {
  ultima: Tarea;
  ahora: Momento;
  junto: RefObject<HTMLElement | null>;
  alDeshacer: (tarea: Tarea) => void;
  alCambiarLaHora: (tarea: Tarea, hora: string) => void;
  alAcabar: () => void;
}

export function UltimaApuntada({
  ultima,
  ahora,
  junto,
  alDeshacer,
  alCambiarLaHora,
  alAcabar,
}: PropiedadesUltimaApuntada) {
  const caja = useRef<HTMLDivElement>(null);
  const { choque, dejarlaIgual } = useChoqueDeLaUltima(ultima, ahora);
  const mejorHora = choque?.mejorHora;

  return (
    <Cajita
      ref={caja}
      espera={choque !== undefined}
      paso={`${ultima.id} ${ultima.hora}`}
      buscarAncla={() => (junto.current ? medirALoAnchoDelPanel(junto.current) : new DOMRect())}
      alCerrar={alAcabar}
    >
      <output className="leading-6 font-bold">{contarLoApuntado(ultima, ahora.dia)}</output>
      {choque && (
        <p role="alert" className="leading-6">
          {preguntarPorElChoque(choque.con, mejorHora)}
        </p>
      )}
      <div className="-mr-2 flex flex-wrap items-center">
        {mejorHora && (
          <Button
            variant="compacto"
            size="opcion"
            className={`${PEQUENIO} px-2`}
            onClick={() => alCambiarLaHora(ultima, mejorHora)}
          >
            A {ponerArticulo(mejorHora)}
          </Button>
        )}
        {choque && (
          <Button variant="ligero" size="enLista" className={PEQUENIO} onClick={dejarlaIgual}>
            Dejarla
          </Button>
        )}
        <Button
          variant="ligero"
          size="enLista"
          className={`${PEQUENIO} first:-ml-1`}
          onClick={() => alDeshacer(ultima)}
        >
          Deshacer
        </Button>
      </div>
    </Cajita>
  );
}
