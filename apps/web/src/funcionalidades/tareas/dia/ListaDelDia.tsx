import { cn } from 'cn';

import { ListaDeTareas } from '../lista/ListaDeTareas';
import { ListaQueSeDesplaza } from '../lista/ListaQueSeDesplaza';
import type { ElDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { Bloque } from './Bloque';
import { OtrasPendientes } from './OtrasPendientes';

export type Abierto = 'hecho' | 'pendiente' | undefined;

interface PropiedadesListaDelDia extends Pick<ElDia, 'pasadas' | 'hechas'> {
  abierto: Abierto;
  despues: Tarea[];
}

const TITULOS = { hecho: 'Lo hecho', pendiente: 'De otros días', despues: 'Después' } as const;

export function ListaDelDia({ abierto, despues, pasadas, hechas }: PropiedadesListaDelDia) {
  const que = abierto ?? 'despues';
  if (que === 'despues' && despues.length === 0) return null;

  return (
    <Bloque
      key={que}
      titulo={TITULOS[que]}
      className={cn(
        'min-h-36 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0',
        abierto && 'h-68',
      )}
    >
      <ListaQueSeDesplaza>
        {que === 'pendiente' ? (
          <OtrasPendientes tareas={pasadas} />
        ) : (
          <ListaDeTareas tareas={que === 'hecho' ? hechas : despues} />
        )}
      </ListaQueSeDesplaza>
    </Bloque>
  );
}
