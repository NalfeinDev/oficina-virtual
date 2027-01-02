import { useState } from 'react';

import { usePrefiereMenosMovimiento } from '../../compartido/movimiento/usePrefiereMenosMovimiento';
import type { Tarea } from './tarea';
import { useCambiosDeTareas } from './tareas.consultas';

export const MS_DEL_GESTO = 600;

export function useMarcarTareas() {
  const { completar, deshacer } = useCambiosDeTareas();
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();
  const [celebrando, setCelebrando] = useState<string>();

  const celebrar = (id: string) => {
    setCelebrando(id);
    setTimeout(() => setCelebrando((actual) => (actual === id ? undefined : actual)), MS_DEL_GESTO);
  };

  return {
    celebrando,
    alMarcar: ({ id, hechaEl }: Tarea) => {
      if (hechaEl) {
        setCelebrando(undefined);
        deshacer(id);
        return;
      }
      if (!prefiereMenosMovimiento) celebrar(id);
      completar(id);
    },
  };
}
