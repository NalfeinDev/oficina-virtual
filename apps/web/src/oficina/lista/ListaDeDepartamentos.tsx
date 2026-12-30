import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Check, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useId } from 'react';
import { NavLink } from 'react-router';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { IconoDeDepartamento } from '../../compartido/departamentos/IconoDeDepartamento';
import { Button } from '../../compartido/interfaz/button';

interface PropiedadesListaDeDepartamentos {
  estaAbierta: boolean;
  alAbrirOPlegar: () => void;
}

export function ListaDeDepartamentos({
  estaAbierta,
  alAbrirOPlegar,
}: PropiedadesListaDeDepartamentos) {
  const idDeLaLista = useId();
  const IconoDelBoton = estaAbierta ? PanelLeftClose : PanelLeftOpen;

  return (
    <nav
      aria-label="Departamentos"
      className="absolute top-margen left-margen z-10 max-h-[calc(100dvh-6rem)] w-68 overflow-y-auto rounded-superficie bg-superficie p-2 text-tinta shadow-superficie"
    >
      <Button
        variant="suave"
        aria-expanded={estaAbierta}
        aria-controls={idDeLaLista}
        className="w-full justify-start px-3"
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
          {DEPARTAMENTOS.map((id) => (
            <ElementoDeLaLista key={id} id={id} />
          ))}
        </ul>
      </div>
    </nav>
  );
}

function ElementoDeLaLista({ id }: { id: (typeof DEPARTAMENTOS)[number] }) {
  return (
    <li>
      <NavLink
        to={`/${id}`}
        className="group flex min-h-toque items-center gap-3 rounded-control px-3 text-sm outline-tinta hover:bg-fondo focus-visible:outline-3 focus-visible:-outline-offset-3 aria-[current=page]:bg-fondo aria-[current=page]:font-bold"
      >
        <IconoDeDepartamento departamento={id} />
        {FICHAS_DE_DEPARTAMENTOS[id].nombre}
        <Check
          aria-hidden
          className="ml-auto hidden size-4 shrink-0 group-aria-[current=page]:block"
        />
      </NavLink>
    </li>
  );
}
