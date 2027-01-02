import { useEffect, useEffectEvent, useState } from 'react';

import { useMotor } from './useMotor';

export function useArrastrar(alSoltarEnElPasado: () => void) {
  const motor = useMotor();
  const [estaArrastrando, setEstaArrastrando] = useState(false);
  const avisar = useEffectEvent(alSoltarEnElPasado);

  useEffect(
    () =>
      motor?.monitorForElements({
        onDragStart: () => setEstaArrastrando(true),
        onDrop: ({ location: { current } }) => {
          setEstaArrastrando(false);
          if (current.dropTargets.length > 0) return;
          const { clientX, clientY } = current.input;
          const debajo = document.elementsFromPoint(clientX, clientY);
          if (debajo.some((elemento) => elemento.matches('[data-pasado]'))) avisar();
        },
      }),
    [motor],
  );

  return { motor, estaArrastrando };
}
