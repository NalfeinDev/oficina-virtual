import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { createContext } from 'react';

import type { Tarea } from './tarea';

interface DatosDelPanel {
  departamento: Departamento;
  hoy: string;
  celebrando: string | undefined;
  alMarcar: (tarea: Tarea) => void;
  alAcabarElGesto: () => void;
  alApuntar: () => void;
}

export const ContextoDelPanel = createContext<DatosDelPanel>({
  departamento: 'coordinacion',
  hoy: '',
  celebrando: undefined,
  alMarcar: () => {},
  alAcabarElGesto: () => {},
  alApuntar: () => {},
});
