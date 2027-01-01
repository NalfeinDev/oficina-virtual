import { TituloConFoco } from '../errores/TituloConFoco';

interface PropiedadesCabeceraDeAcceso {
  titulo: string;
  frase: string;
  enfocaElTitulo?: boolean | undefined;
}

export function CabeceraDeAcceso({
  titulo,
  frase,
  enfocaElTitulo = false,
}: PropiedadesCabeceraDeAcceso) {
  return (
    <>
      <div className="text-3xl font-extrabold text-balance lateral:text-[2.125rem]/[1.15]">
        {enfocaElTitulo ? <TituloConFoco>{titulo}</TituloConFoco> : <h1>{titulo}</h1>}
      </div>
      <p className="mt-2 mb-5 text-balance text-tinta-suave justo:mb-4">{frase}</p>
    </>
  );
}
