import { Hueco } from '../../../compartido/esqueletos/Hueco';

const TRES_FILAS = ['w-3/4', 'w-1/2', 'w-2/3'];

export function EsqueletoDelDia() {
  return (
    <>
      <span className="border-b border-borde-campo/40">
        <span className="flex h-12 items-center">
          <Hueco className="h-4 w-2/3" />
        </span>
      </span>
      <div className="flex flex-col gap-2">
        <span className="flex h-6 items-center">
          <Hueco className="h-4 w-24" />
        </span>
        <Hueco forma="tarjeta" className="h-21" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="flex h-6 items-center">
          <Hueco className="h-4 w-20" />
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
