import { useState } from 'react';

import { usePrefiereMenosMovimiento } from '../../compartido/movimiento/usePrefiereMenosMovimiento';
import type { Tarea } from './tarea';
import { useCambiosDeTareas } from './tareas.consultas';

export function useMarcarTareas() {
  const { completar, deshacer } = useCambiosDeTareas();
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();
  const [celebrando, setCelebrando] = useState<string>();

  return {
    celebrando,
    alMarcar: ({ id, hechaEl }: Tarea) => {
      if (hechaEl) {
        setCelebrando(undefined);
        deshacer(id);
        return;
      }
      if (!prefiereMenosMovimiento) setCelebrando(id);
      completar(id);
    },
    alAcabarElGesto: () => setCelebrando(undefined),
  };
}
