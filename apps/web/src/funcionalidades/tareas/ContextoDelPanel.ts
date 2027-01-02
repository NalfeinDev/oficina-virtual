import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { createContext } from 'react';

import type { Tarea } from './tarea';

interface DatosDelPanel {
  departamento: Departamento;
  hoy: string;
  hora: string;
  celebrando: string | undefined;
  chocan?: ReadonlySet<string>;
  soloSeApuntaAqui?: boolean;
  alMarcar: (tarea: Tarea) => void;
  alApuntar: () => void;
}

export const ContextoDelPanel = createContext<DatosDelPanel>({
  departamento: 'coordinacion',
  hoy: '',
  hora: '',
  celebrando: undefined,
  alMarcar: () => {},
  alApuntar: () => {},
});
