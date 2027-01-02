import { AvisoDeChoque } from '../choques/AvisoDeChoque';
import { AvisoDeMover } from './AvisoDeMover';
import type { useLoHecho } from './useLoHecho';

interface PropiedadesAvisosDeLoHecho {
  loHecho: ReturnType<typeof useLoHecho>;
  alResponder: () => void;
}

export function AvisosDeLoHecho({ loHecho, alResponder }: PropiedadesAvisosDeLoHecho) {
  const { aviso, choque, dejarlaIgual, cambiarLaHora, deshacer, olvidar } = loHecho;
  const responder = (hacer: () => void) => {
    hacer();
    alResponder();
  };

  return (
    <>
      {choque && (
        <div className="fixed inset-x-margen bottom-margen z-50 mx-auto max-w-110 rounded-medio shadow-superficie">
          <AvisoDeChoque
            {...choque}
            alDejarla={() => responder(dejarlaIgual)}
            alCambiarLaHora={(hora) => responder(() => cambiarLaHora(hora))}
          />
        </div>
      )}
      <AvisoDeMover aviso={aviso} alDeshacer={() => responder(deshacer)} alAcabar={olvidar} />
    </>
  );
}
