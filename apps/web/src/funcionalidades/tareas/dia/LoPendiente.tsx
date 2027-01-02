import { use } from 'react';

import { pintarTarjetaDe } from '../../../compartido/departamentos/colores';
import { redactarDeCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarEnUnaFrase } from '../contar-tarea';
import type { TareaConDia } from '../datos/repartir';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import { AbrirLasPendientes } from './AbrirLasPendientes';
import { LineaPendiente } from './LineaPendiente';
import { OtrasPendientes } from './OtrasPendientes';

const BOTON =
  'relative min-h-8 rounded-pequenio font-bold after:absolute after:-inset-y-2 after:inset-x-0';

interface PropiedadesLoPendiente {
  tareas: TareaConDia[];
  estaAbierto: boolean;
  seDespliegaDentro: boolean;
  alAlternar: () => void;
}

export function LoPendiente({
  tareas,
  estaAbierto,
  seDespliegaDentro,
  alAlternar,
}: PropiedadesLoPendiente) {
  const { departamento, hoy } = use(ContextoDelPanel);
  const { alPasarAHoy, alElegirDato, alDarPorHecha } = use(ContextoDeMover);
  const reciente = tareas.at(-1);
  if (!reciente) return null;

  return (
    <section
      aria-label="Pendiente de otros días"
      className="sobre-color flex shrink-0 flex-col gap-2 rounded-base p-4 lateral:justo:py-2"
      style={pintarTarjetaDe(reciente.departamento)}
    >
      <div className="flex items-center gap-2">
        <LineaPendiente
          tarea={reciente}
          className="grow"
          texto={
            <>
              Pendiente {redactarDeCuando(reciente.dia, hoy)}:{' '}
              <b>{nombrarEnUnaFrase(reciente, departamento)}</b>
            </>
          }
        />
        {tareas.length > 1 && (
          <AbrirLasPendientes
            cuantas={tareas.length}
            estaAbierto={estaAbierto}
            alPulsar={alAlternar}
          />
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="compacto"
          size="opcion"
          className={BOTON}
          onClick={() => alPasarAHoy([reciente])}
        >
          Pasar a hoy
        </Button>
        <Button
          variant="ligero"
          size="enLista"
          className={BOTON}
          onClick={({ currentTarget }) => alElegirDato('dia', reciente, currentTarget)}
        >
          Otro día
        </Button>
        <Button
          variant="ligero"
          size="enLista"
          className={BOTON}
          onClick={() => alDarPorHecha(reciente)}
        >
          Ya la hice
        </Button>
      </div>
      {estaAbierto && seDespliegaDentro && (
        <Desplegado>
          <OtrasPendientes tareas={tareas} />
        </Desplegado>
      )}
    </section>
  );
}
