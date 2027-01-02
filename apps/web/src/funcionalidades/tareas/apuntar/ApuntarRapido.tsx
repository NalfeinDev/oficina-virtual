import { Suspense, useState } from 'react';

import { cargarAparte } from '../../../compartido/trozos/cargar-aparte';
import { BotonDeApuntar } from './BotonDeApuntar';
import { useTeclaDeApuntar } from './useTeclaDeApuntar';
import type { PropiedadesVentanaDeApuntar } from './VentanaDeApuntar';

const VentanaDeApuntar = cargarAparte(
  async () => (await import('./VentanaDeApuntar')).VentanaDeApuntar,
);

interface PropiedadesApuntarRapido extends PropiedadesVentanaDeApuntar {
  hayPanel: boolean;
}

export function ApuntarRapido({ hayPanel, ...ventana }: PropiedadesApuntarRapido) {
  const [seHaAbierto, setSeHaAbierto] = useState(false);
  const abrir = () => ventana.alAbrirOCerrar(true);
  useTeclaDeApuntar(abrir);
  if (ventana.estaAbierto && !seHaAbierto) setSeHaAbierto(true);

  return (
    <>
      {!hayPanel && (
        <BotonDeApuntar
          className="sobre-cristal fixed right-margen bottom-margen z-20"
          alPulsar={abrir}
        />
      )}
      {seHaAbierto && (
        <Suspense>
          <VentanaDeApuntar {...ventana} />
        </Suspense>
      )}
    </>
  );
}
