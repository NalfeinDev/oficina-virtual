import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import type { RefObject } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';

/**
 * Van encima del lienzo, no dentro. `ColocarRotulos` los pone en su sitio y escribe
 * `data-formato`; hasta entonces no se ven. Los lectores de pantalla los saltan, porque
 * repiten la lista de departamentos.
 */
export function Rotulos({ contenedor }: { contenedor: RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={contenedor}
      aria-hidden
      className="group pointer-events-none invisible absolute inset-0 overflow-hidden select-none data-formato:visible"
    >
      {DEPARTAMENTOS.map((id) => (
        <div
          key={id}
          className="absolute top-0 left-0 rounded-xl bg-white/90 px-2 py-0.5 text-center whitespace-nowrap text-tinta shadow-sm"
        >
          <p className="text-sm leading-5 font-bold">{FICHAS_DE_DEPARTAMENTOS[id].avatar}</p>
          <p className="text-xs leading-4 group-data-[formato=corto]:hidden">
            {FICHAS_DE_DEPARTAMENTOS[id].nombre}
          </p>
        </div>
      ))}
    </div>
  );
}
