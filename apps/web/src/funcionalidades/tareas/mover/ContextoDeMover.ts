import { createContext } from 'react';

import type { Tarea } from '../tarea';
import type { Motor } from './useMotor';

interface DatosDeMover {
  motor: Motor | undefined;
  alCoger: (tarea: Tarea) => void;
  puedeCaerEn: (dia: string) => boolean;
  alSoltarEn: (dia: string, sobre: Element | null) => void;
  alCambiarDia: (tarea: Tarea, desde: Element) => void;
  alDejarPara: (tareas: Tarea[], dia: string | undefined) => void;
  alAbrirFicha: (tarea: Tarea, desde: Element) => void;
}

export const ContextoDeMover = createContext<DatosDeMover>({
  motor: undefined,
  alCoger: () => {},
  puedeCaerEn: () => false,
  alSoltarEn: () => {},
  alCambiarDia: () => {},
  alDejarPara: () => {},
  alAbrirFicha: () => {},
});
