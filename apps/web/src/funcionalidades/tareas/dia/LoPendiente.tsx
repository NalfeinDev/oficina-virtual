import { cn } from 'cn';
import { use } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { redactarDeCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { useEsBaja } from '../../../compartido/movimiento/useEsBaja';
import { ContextoDelPanel } from '../ContextoDelPanel';
import type { TareaConDia } from '../datos/repartir';
import { NombreQueAbre } from '../ficha/NombreQueAbre';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import { AbrirLasPendientes } from './AbrirLasPendientes';
import { OtrasPendientes } from './OtrasPendientes';

interface PropiedadesLoPendiente {
  tareas: TareaConDia[];
  estaAbierto: boolean;
  esColumna: boolean;
  alAlternar: () => void;
}

export function LoPendiente({
  tareas,
  estaAbierto,
  esColumna,
  alAlternar,
}: PropiedadesLoPendiente) {
  const { hoy } = use(ContextoDelPanel);
  const { alPasarAHoy, alCambiarDia, alDarPorHecha } = use(ContextoDeMover);
  const enUnaLinea = useEsBaja() && esColumna;
  const reciente = tareas.at(-1);
  if (!reciente) return null;
  const abrir = tareas.length > 1 && (
    <AbrirLasPendientes
      cuantas={tareas.length}
      esCorto={enUnaLinea}
      estaAbierto={estaAbierto}
      alPulsar={alAlternar}
    />
  );

  return (
    <section
      aria-label="Pendiente de otros días"
      className={cn(
        'sobre-color flex rounded-base',
        enUnaLinea ? 'items-center gap-2 p-2 pl-4' : 'flex-col gap-4 p-4',
      )}
      style={{ backgroundColor: pedirColorSuave(reciente.departamento) }}
    >
      {!enUnaLinea && abrir}
      <div data-tarea={reciente.id} className="relative min-w-0 grow">
        <p className="truncate text-sm leading-5 text-tinta-suave">
          Pendiente {redactarDeCuando(reciente.dia, hoy)}
        </p>
        <NombreQueAbre
          tarea={reciente}
          className={cn('text-base font-bold after:rounded-pequenio', enUnaLinea && 'truncate')}
        />
      </div>
      {enUnaLinea && abrir}
      <div className="flex shrink-0 items-center">
        <Button
          variant="compacto"
          size="opcion"
          className="mr-auto"
          onClick={() => alPasarAHoy([reciente])}
        >
          Pasar a hoy
        </Button>
        {!enUnaLinea && (
          <>
            <Button
              variant="ligero"
              size="enLista"
              onClick={({ currentTarget }) => alCambiarDia(reciente, currentTarget)}
            >
              Otro día
            </Button>
            <Button variant="ligero" size="enLista" onClick={() => alDarPorHecha(reciente)}>
              Ya la hice
            </Button>
          </>
        )}
      </div>
      {estaAbierto && !esColumna && (
        <Desplegado>
          <OtrasPendientes tareas={tareas} />
        </Desplegado>
      )}
    </section>
  );
}
