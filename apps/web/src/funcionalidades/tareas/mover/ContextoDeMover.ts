import { createContext } from 'react';

import type { Cambio } from '../datos/corregir';
import type { Tarea } from '../tarea';
import type { Motor } from './useMotor';

export type Dato = 'cuando' | 'dia' | 'hora' | 'repetir' | 'agente';

interface DatosDeMover {
  motor: Motor | undefined;
  estaArrastrando: boolean;
  alCoger: (tarea: Tarea) => void;
  puedeCaerEn: (dia: string) => boolean;
  alSoltarEn: (dia: string) => void;
  alPasarAHoy: (tareas: Tarea[]) => void;
  alDarPorHecha: (tarea: Tarea) => void;
  alAbrirFicha: (tarea: Tarea, desde: Element) => void;
  alVolver: () => void;
  alBorrar: (tarea: Tarea) => void;
  alDuplicar: (tarea: Tarea) => void;
  alCorregir: (tarea: Tarea, cambio: Cambio) => void;
  alElegirDato: (dato: Dato, tarea: Tarea, desde: Element) => void;
  devolverElFoco: () => HTMLElement | null;
}

export const ContextoDeMover = createContext<DatosDeMover>({
  motor: undefined,
  estaArrastrando: false,
  alCoger: () => {},
  puedeCaerEn: () => false,
  alSoltarEn: () => {},
  alPasarAHoy: () => {},
  alDarPorHecha: () => {},
  alAbrirFicha: () => {},
  alVolver: () => {},
  alBorrar: () => {},
  alDuplicar: () => {},
  alCorregir: () => {},
  alElegirDato: () => {},
  devolverElFoco: () => null,
});
