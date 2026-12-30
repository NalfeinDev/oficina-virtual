import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Check, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useId } from 'react';
import { NavLink } from 'react-router';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { ICONOS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/iconos';

const FOCO = 'focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-tinta';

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
      className="absolute top-4 left-4 z-10 max-h-[calc(100dvh-6rem)] w-60 overflow-y-auto rounded-xl bg-white p-2 text-tinta shadow-md"
    >
      <button
        type="button"
        aria-expanded={estaAbierta}
        aria-controls={idDeLaLista}
        className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-bold hover:bg-fondo ${FOCO}`}
        onClick={alAbrirOPlegar}
      >
        <IconoDelBoton aria-hidden className="size-5" />
        Departamentos
      </button>
      <div
        id={idDeLaLista}
        inert={!estaAbierta}
        className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${estaAbierta ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}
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
  const Icono = ICONOS_DE_DEPARTAMENTOS[id];

  return (
    <li>
      <NavLink
        to={`/${id}`}
        className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm hover:bg-fondo aria-[current=page]:bg-fondo aria-[current=page]:font-bold ${FOCO}`}
      >
        <span
          className="grid size-7 shrink-0 place-items-center rounded-lg"
          style={{ backgroundColor: `var(--color-departamento-${id})` }}
        >
          <Icono aria-hidden className="size-4" />
        </span>
        {FICHAS_DE_DEPARTAMENTOS[id].nombre}
        <Check
          aria-hidden
          className="ml-auto hidden size-4 shrink-0 group-aria-[current=page]:block"
        />
      </NavLink>
    </li>
  );
}
