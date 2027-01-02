import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Check, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react';
import { type Ref, useId } from 'react';
import { Link, NavLink } from 'react-router';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { Retrato } from '../../compartido/ilustraciones/Retrato';
import { Button } from '../../compartido/interfaz/button';

interface PropiedadesListaDeDepartamentos {
  estaAbierta: boolean;
  primerEnlace: Ref<HTMLAnchorElement>;
  alAbrirOPlegar: () => void;
}

export function ListaDeDepartamentos({
  estaAbierta,
  primerEnlace,
  alAbrirOPlegar,
}: PropiedadesListaDeDepartamentos) {
  const idDeLaLista = useId();
  const IconoDelBoton = estaAbierta ? PanelLeftClose : PanelLeftOpen;

  return (
    <div className="sobre-cristal dark:scheme-dark absolute top-margen left-margen z-10 max-h-[calc(100dvh-6rem)] w-72 overflow-y-auto rounded-base bg-superficie p-2 text-tinta shadow-superficie">
      <nav aria-label="Departamentos">
        <Button
          variant="suave"
          size="enLista"
          aria-expanded={estaAbierta}
          aria-controls={idDeLaLista}
          className="w-[calc(100%-3.5rem)] text-lg"
          onClick={alAbrirOPlegar}
        >
          <IconoDelBoton aria-hidden className="size-5" />
          Departamentos
        </Button>
        <div
          id={idDeLaLista}
          inert={!estaAbierta}
          className={`grid transition-[grid-template-rows,opacity] duration-900 ease-camara motion-reduce:transition-none ${estaAbierta ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <ul className="min-h-0 overflow-hidden">
            {DEPARTAMENTOS.map((id, posicion) => (
              <ElementoDeLaLista key={id} id={id} ref={posicion === 0 ? primerEnlace : undefined} />
            ))}
          </ul>
        </div>
      </nav>
      <Link
        to="/configuracion"
        aria-label="Configuración"
        title="Configuración"
        className="absolute top-2 right-2 grid size-toque place-items-center rounded-pequenio text-principal outline-principal hover:bg-principal-suave focus-visible:outline-3 focus-visible:-outline-offset-3"
      >
        <Settings aria-hidden className="size-5" />
      </Link>
    </div>
  );
}

interface PropiedadesElementoDeLaLista {
  id: Departamento;
  ref: Ref<HTMLAnchorElement> | undefined;
}

function ElementoDeLaLista({ id, ref }: PropiedadesElementoDeLaLista) {
  return (
    <li>
      <NavLink
        ref={ref}
        to={`/${id}`}
        className="group flex min-h-toque items-center gap-2 rounded-pequenio px-2 text-base outline-principal hover:bg-campo focus-visible:outline-3 focus-visible:-outline-offset-3 aria-[current=page]:bg-principal-suave"
      >
        <Retrato de={id} tamanio="pequenio" />
        {FICHAS_DE_DEPARTAMENTOS[id].nombre}
        <Check
          aria-hidden
          className="ml-auto hidden size-5 shrink-0 text-principal group-aria-[current=page]:block"
        />
      </NavLink>
    </li>
  );
}
