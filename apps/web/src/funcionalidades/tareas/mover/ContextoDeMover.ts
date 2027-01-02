import { createContext } from 'react';

import type { Tarea } from '../tarea';
import type { Motor } from './useMotor';

interface DatosDeMover {
  motor: Motor | undefined;
  alCoger: (tarea: Tarea) => void;
  puedeCaerEn: (dia: string) => boolean;
  alSoltarEn: (dia: string, sobre: Element | null) => void;
  alCambiarDia: (tarea: Tarea, desde: Element) => void;
  alPasarAHoy: (tareas: Tarea[]) => void;
  alDarPorHecha: (tarea: Tarea) => void;
  alAbrirFicha: (tarea: Tarea, desde: Element) => void;
  alVolver: () => void;
  alBorrar: (tarea: Tarea) => void;
  devolverElFoco: () => HTMLElement | null;
}

export const ContextoDeMover = createContext<DatosDeMover>({
  motor: undefined,
  alCoger: () => {},
  puedeCaerEn: () => false,
  alSoltarEn: () => {},
  alCambiarDia: () => {},
  alPasarAHoy: () => {},
  alDarPorHecha: () => {},
  alAbrirFicha: () => {},
  alVolver: () => {},
  alBorrar: () => {},
  devolverElFoco: () => null,
});
