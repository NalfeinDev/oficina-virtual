import { esquemaCambiosDeTareas } from '@oficina/contratos/tareas/tarea';
import { expect, it } from 'vitest';

import { crearTareasInventadas } from './tareas-inventadas.js';

it.each(['2027-01-02', '2028-02-29', '2027-03-28'])(
  'las inventadas del %s cumplen el contrato y caben en un envío',
  (hoy) => {
    const guardar = crearTareasInventadas(hoy);
    const { data } = esquemaCambiosDeTareas.safeParse({ guardar, quitar: [], soltar: [] });

    expect(data?.guardar).toHaveLength(guardar.length);
    expect(guardar.some(({ repeticion }) => repeticion)).toBe(true);
    expect(guardar.some(({ hechaEl }) => hechaEl)).toBe(true);
    expect(guardar.some(({ dia }) => !dia)).toBe(true);
  },
);
