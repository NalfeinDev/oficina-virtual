import { Hueco } from '../../../compartido/esqueletos/Hueco';

const TRES_FILAS = ['w-3/4', 'w-1/2', 'w-2/3'];

export function EsqueletoDelDia({ conTitulo = false }: { conTitulo?: boolean }) {
  return (
    <>
      <span className="flex h-14.5 items-center rounded-medio border border-borde-campo/40 px-4">
        <Hueco className="h-4 w-1/2" />
      </span>
      {!conTitulo && (
        <span className="flex h-6 items-center gap-4">
          <Hueco className="h-4 w-12 shrink-0" />
          <Hueco className="h-1.5 w-full" />
        </span>
      )}
      <Hueco forma="tarjeta" className="h-20 lateral:justo:h-16" />
      <div className="flex flex-col gap-2">
        <span className="flex h-8 items-center">
          <Hueco className="h-4 w-40" />
        </span>
        <div>
          {TRES_FILAS.map((ancho) => (
            <span key={ancho} className="flex h-12 items-center gap-2">
              <Hueco className="h-4 w-10 shrink-0" />
              <span className="grow">
                <Hueco className={`h-4 ${ancho}`} />
              </span>
              <Hueco forma="circulo" className="size-6 shrink-0" />
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
