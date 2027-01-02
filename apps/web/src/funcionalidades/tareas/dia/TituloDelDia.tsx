import { use } from 'react';

import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';

interface PropiedadesTituloDelDia {
  id?: string;
  dia: string;
  hechas: number;
  total: number;
}

export function TituloDelDia({ id, dia, hechas, total }: PropiedadesTituloDelDia) {
  const { hoy, celebrando } = use(ContextoDelPanel);
  const acabaDeTerminar = celebrando !== undefined && hechas === total;

  return (
    <div className="flex items-center gap-4">
      <h2 id={id} className="text-xl leading-6 font-extrabold">
        {redactarDiaLargo(dia, hoy)}
      </h2>
      {total > 0 && (
        <>
          <span
            aria-hidden
            data-celebra={acabaDeTerminar || undefined}
            className="h-1.5 min-w-8 grow rounded-full bg-apagado data-celebra:animate-contar motion-reduce:data-celebra:animate-none"
          >
            <span
              className="block h-full rounded-full bg-confirmado transition-[width] duration-500 ease-out motion-reduce:transition-none"
              style={{ width: `${(hechas / total) * 100}%` }}
            />
          </span>
          <output className="shrink-0 text-base leading-6">
            {hechas} de {total}
            <span className="sr-only"> hechas</span>
          </output>
        </>
      )}
    </div>
  );
}
