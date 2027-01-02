import { Suspense, useState } from 'react';

import { cargarAparte } from '../../../compartido/trozos/cargar-aparte';
import { BotonDeApuntar } from './BotonDeApuntar';
import { useTeclaDeApuntar } from './useTeclaDeApuntar';

const GloboDeApuntar = cargarAparte(async () => (await import('./GloboDeApuntar')).GloboDeApuntar);

interface PropiedadesApuntarRapido {
  estaAbierto: boolean;
  hayPanel: boolean;
  alAbrirOCerrar: (estaAbierto: boolean) => void;
}

export function ApuntarRapido({ estaAbierto, hayPanel, alAbrirOCerrar }: PropiedadesApuntarRapido) {
  const [boton, setBoton] = useState<HTMLElement | null>(null);
  const [seHaAbierto, setSeHaAbierto] = useState(false);
  useTeclaDeApuntar(() => alAbrirOCerrar(true));
  if (estaAbierto && !seHaAbierto) setSeHaAbierto(true);

  return (
    <>
      {!hayPanel && (
        <BotonDeApuntar
          ref={setBoton}
          className="sobre-cristal fixed right-margen bottom-margen z-20"
          alPulsar={() => alAbrirOCerrar(!estaAbierto)}
        />
      )}
      {seHaAbierto && (
        <Suspense>
          <GloboDeApuntar
            estaAbierto={estaAbierto}
            origen={boton}
            alCerrar={() => alAbrirOCerrar(false)}
          />
        </Suspense>
      )}
    </>
  );
}
