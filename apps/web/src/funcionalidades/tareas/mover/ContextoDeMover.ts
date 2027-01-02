import { createContext } from 'react';

import type { Tarea } from '../tarea';
import type { Motor } from './useMotor';

interface DatosDeMover {
  motor: Motor | undefined;
  alCoger: (tarea: Tarea) => void;
  puedeCaerEn: (dia: string) => boolean;
  alSoltarEn: (dia: string) => void;
  alCambiarDia: (tarea: Tarea) => void;
  alAbrirFicha: (tarea: Tarea, desde: Element) => void;
}

export const ContextoDeMover = createContext<DatosDeMover>({
  motor: undefined,
  alCoger: () => {},
  puedeCaerEn: () => false,
  alSoltarEn: () => {},
  alCambiarDia: () => {},
  alAbrirFicha: () => {},
});
