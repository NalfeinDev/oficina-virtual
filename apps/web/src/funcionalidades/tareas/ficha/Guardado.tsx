import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';

import type { Tarea } from '../tarea';

export const MS_DE_GUARDADO = 1800;

export function Guardado({ tarea }: { tarea: Tarea }) {
  const { texto, descripcion, dia, hora, duracion, repeticion, departamento } = tarea;
  const actual = [texto, descripcion, dia, hora, duracion, repeticion, departamento].join('\n');
  const [visto, setVisto] = useState({ actual, seGuardo: false });
  if (visto.actual !== actual) setVisto({ actual, seGuardo: true });

  useEffect(() => {
    if (!visto.seGuardo) return undefined;
    const espera = setTimeout(
      () => setVisto(({ actual: ultimo }) => ({ actual: ultimo, seGuardo: false })),
      MS_DE_GUARDADO,
    );
    return () => clearTimeout(espera);
  }, [visto]);

  return (
    <output className="flex items-center gap-1 text-sm text-tinta-suave">
      {visto.seGuardo && (
        <>
          <Check aria-hidden className="size-4" />
          Guardado
        </>
      )}
    </output>
  );
}
