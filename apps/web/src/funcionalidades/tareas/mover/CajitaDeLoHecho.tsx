import { useRef, useState } from 'react';

import { ponerArticulo } from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import { preguntarPorElChoque } from '../contar-tarea';
import { ElegirHoras } from '../horas/ElegirHoras';
import { Cajita } from './Cajita';
import type { useLoHecho } from './useLoHecho';

const PEQUENIO =
  'relative min-h-8 rounded-pequenio text-sm after:absolute after:-inset-y-2 after:inset-x-0';

interface PropiedadesCajitaDeLoHecho {
  loHecho: ReturnType<typeof useLoHecho>;
  buscarAncla: () => DOMRect;
  alCambiarTodas: () => void;
  alDeshacer: () => void;
  alCerrar: () => void;
}

export function CajitaDeLoHecho({
  loHecho,
  buscarAncla,
  alCambiarTodas,
  alDeshacer,
  alCerrar,
}: PropiedadesCajitaDeLoHecho) {
  const { hecho, tarea, choque, cambiarLaHora } = loHecho;
  const caja = useRef<HTMLDivElement>(null);
  const [eligeHora, setEligeHora] = useState(false);
  if (!hecho) return null;

  const { titulo, serie, pideLaHora = false, antes, despues } = hecho;
  const frase = serie?.frase ?? hecho.frase;
  const responder = (hacer: () => void) => () => {
    hacer();
    caja.current?.focus({ preventScroll: true });
  };
  const mejorHora = choque?.mejorHora;
  const otraHora = (
    <Button
      variant="ligero"
      size="enLista"
      className={`${PEQUENIO} px-1`}
      onClick={responder(() => setEligeHora(true))}
    >
      Otra hora
    </Button>
  );

  return (
    <Cajita
      ref={caja}
      paso={`${titulo} ${frase}`}
      espera={choque !== undefined || eligeHora}
      buscarAncla={buscarAncla}
      alCerrar={alCerrar}
    >
      {titulo && <p className="leading-6 font-bold wrap-anywhere">{titulo}</p>}
      {eligeHora && tarea && (
        <ElegirHoras
          hora={tarea.hora}
          duracion={tarea.duracion}
          alElegir={(horas) => {
            if ('hora' in horas) setEligeHora(false);
            cambiarLaHora(horas);
          }}
        />
      )}
      {!eligeHora && choque && (
        <>
          <p className="leading-6">{preguntarPorElChoque(choque.con, mejorHora)}</p>
          <div className="-mr-2 flex flex-wrap items-center">
            {mejorHora && (
              <Button
                variant="compacto"
                size="opcion"
                className={`${PEQUENIO} px-2`}
                onClick={responder(() => cambiarLaHora({ hora: mejorHora }))}
              >
                A {ponerArticulo(mejorHora)}
              </Button>
            )}
            <Button
              variant="ligero"
              size="enLista"
              className={`${PEQUENIO} px-1`}
              onClick={alCerrar}
            >
              Dejarla
            </Button>
            {otraHora}
          </div>
        </>
      )}
      {!eligeHora && !choque && antes !== despues && (
        <div className="-mr-2 flex items-center">
          {pideLaHora && tarea && (
            <Button
              variant="compacto"
              size="opcion"
              className={`${PEQUENIO} px-2`}
              onClick={tarea.hora ? alCerrar : responder(() => setEligeHora(true))}
            >
              {tarea.hora ? `Mantener ${tarea.hora}` : 'Añadir hora'}
            </Button>
          )}
          {pideLaHora && tarea?.hora && otraHora}
          <Button
            variant="ligero"
            size="enLista"
            className={`${PEQUENIO} px-1 first:-ml-1`}
            onClick={alDeshacer}
          >
            Deshacer
          </Button>
        </div>
      )}
      {frase && (
        <div className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-tinta-suave">
          <p>{frase}</p>
          {serie?.boton && (
            <Button
              variant="ligero"
              size="enLista"
              className={`${PEQUENIO} -ml-1 px-1`}
              onClick={responder(alCambiarTodas)}
            >
              {serie.boton}
            </Button>
          )}
        </div>
      )}
    </Cajita>
  );
}
