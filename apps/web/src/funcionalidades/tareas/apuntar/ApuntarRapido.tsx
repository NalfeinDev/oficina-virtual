import { Suspense, useState } from 'react';

import { BarraAparte } from '../aparte';
import { LimiteDeTareas } from '../guardar/LimiteDeTareas';
import { BarraEnReposo } from './BarraEnReposo';
import { useTeclaDeApuntar } from './useTeclaDeApuntar';

export function ApuntarRapido({ hayPanel }: { hayPanel: boolean }) {
  const [estaAbierta, setEstaAbierta] = useState(false);
  const [seHaAbierto, setSeHaAbierto] = useState(false);
  const abrir = () => {
    setSeHaAbierto(true);
    setEstaAbierta(true);
  };
  useTeclaDeApuntar(() => {
    if (!hayPanel) abrir();
  });
  if (hayPanel && estaAbierta) setEstaAbierta(false);
  if (!seHaAbierto) return !hayPanel && <BarraEnReposo alPulsar={abrir} />;

  return (
    <LimiteDeTareas
      renderAlternativa={({ alPulsar }) => !hayPanel && <BarraEnReposo alPulsar={alPulsar} />}
    >
      <Suspense fallback={!hayPanel && <BarraEnReposo alPulsar={abrir} />}>
        <BarraAparte
          estaAbierta={estaAbierta}
          estaOculta={hayPanel}
          alAbrirOCerrar={setEstaAbierta}
        />
      </Suspense>
    </LimiteDeTareas>
  );
}
