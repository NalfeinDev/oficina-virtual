import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import type { Correcciones } from '../datos/corregir';

interface PropiedadesElegirAgente {
  elegido: Departamento;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirAgente({ elegido, alElegir }: PropiedadesElegirAgente) {
  return (
    <fieldset aria-label="Con quién" className="grid grid-cols-3 gap-2">
      {DEPARTAMENTOS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === elegido}
          aria-label={`${FICHAS_DE_DEPARTAMENTOS[id].avatar}, ${FICHAS_DE_DEPARTAMENTOS[id].nombre}`}
          title={FICHAS_DE_DEPARTAMENTOS[id].nombre}
          onClick={() => alElegir({ departamento: id })}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-medio border border-transparent py-2 text-base leading-6 outline-principal hover:bg-campo-encima focus-visible:outline-3 focus-visible:-outline-offset-3 aria-pressed:border-principal aria-pressed:bg-principal-suave"
        >
          <Retrato de={id} tamanio="pequenio" />
          {FICHAS_DE_DEPARTAMENTOS[id].avatar}
        </button>
      ))}
    </fieldset>
  );
}
