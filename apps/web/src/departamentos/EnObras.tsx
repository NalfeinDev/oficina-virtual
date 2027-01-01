import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { Hammer } from 'lucide-react';

import { FRASES_DE_LOS_AGENTES } from './frases';

export function EnObras({ departamento }: { departamento: Departamento }) {
  return (
    <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
      <p className="text-base leading-6 md:text-xl md:leading-8">
        «{FRASES_DE_LOS_AGENTES[departamento]}»
      </p>
      <p className="flex gap-2 text-base leading-6 text-tinta-suave">
        <Hammer aria-hidden className="h-lh w-5 shrink-0" />
        <span>
          <strong className="text-tinta">En obras.</strong> Todavía estoy montando este despacho y
          aún no se puede usar.
        </span>
      </p>
    </div>
  );
}
