import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface PropiedadesLineaDeDato {
  nombre: string;
  Icono?: LucideIcon;
  cara?: ReactNode;
  valor: string;
  detalle?: string | undefined;
  alPulsar?: ((origen: Element) => void) | undefined;
}

export function LineaDeDato({
  nombre,
  Icono,
  cara,
  valor,
  detalle,
  alPulsar,
}: PropiedadesLineaDeDato) {
  const contenido = (
    <>
      <span className="grid size-8 shrink-0 place-items-center">
        {cara}
        {Icono && <Icono aria-hidden className="size-5 text-tinta-suave" />}
      </span>
      <span className="min-w-0 py-1">
        <span className="sr-only">{nombre}: </span>
        <span className="block wrap-anywhere">{valor}</span>{' '}
        {detalle && <span className="block text-sm text-tinta-suave">{detalle}</span>}
      </span>
    </>
  );

  return (
    <li>
      {alPulsar ? (
        <button
          type="button"
          className="-mx-2 flex min-h-toque w-[calc(100%+1rem)] cursor-pointer items-start gap-2 rounded-pequenio p-2 text-left leading-6 outline-principal transition-colors hover:bg-campo-encima focus-visible:outline-3 motion-reduce:transition-none"
          onClick={({ currentTarget }) => alPulsar(currentTarget)}
        >
          {contenido}
        </button>
      ) : (
        <div className="flex min-h-toque items-start gap-2 py-2 leading-6">{contenido}</div>
      )}
    </li>
  );
}
