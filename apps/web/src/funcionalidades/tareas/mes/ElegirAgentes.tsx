import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';

interface PropiedadesElegirAgentes {
  elegidos: Departamento[];
  alElegir: (elegidos: Departamento[]) => void;
}

export function ElegirAgentes({ elegidos, alElegir }: PropiedadesElegirAgentes) {
  const alternar = (id: Departamento) =>
    alElegir(elegidos.includes(id) ? elegidos.filter((otro) => otro !== id) : [...elegidos, id]);

  return (
    <fieldset className="-mx-4 min-w-0 lateral:mx-0">
      <legend className="sr-only">Ver solo lo de</legend>
      <div className="barra-fina overflow-x-auto px-4 lateral:px-0">
        <div className="flex w-max items-center gap-1 p-1">
          {DEPARTAMENTOS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={elegidos.includes(id)}
              aria-label={FICHAS_DE_DEPARTAMENTOS[id].avatar}
              title={FICHAS_DE_DEPARTAMENTOS[id].avatar}
              data-apartado={(elegidos.length > 0 && !elegidos.includes(id)) || undefined}
              className="cursor-pointer rounded-full border-2 border-transparent p-1 outline-principal transition-opacity hover:bg-principal-suave focus-visible:outline-3 aria-pressed:border-principal data-apartado:opacity-50 data-apartado:hover:opacity-100 motion-reduce:transition-none"
              onClick={() => alternar(id)}
            >
              <Retrato de={id} tamanio="pequenio" />
            </button>
          ))}
          {elegidos.length > 0 && (
            <Button variant="ligero" size="accion" onClick={() => alElegir([])}>
              Ver todo
            </Button>
          )}
        </div>
      </div>
    </fieldset>
  );
}
