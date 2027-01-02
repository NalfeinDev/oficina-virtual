import { useState } from 'react';

import type { Momento } from '../../../compartido/fechas/dias';
import { buscarChoque } from '../choques/choques';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';

export function useChoqueDeLaUltima(ultima: Tarea | undefined, ahora: Momento) {
  const tareas = useTareas();
  const [aceptada, setAceptada] = useState<string>();
  const sePuedeAvisar = ultima && ultima.id !== aceptada;

  return {
    choque: sePuedeAvisar ? buscarChoque(tareas, ultima.id, ahora) : undefined,
    dejarlaIgual: () => setAceptada(ultima?.id),
  };
}
