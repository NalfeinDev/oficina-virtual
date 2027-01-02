import { expect, it } from 'vitest';

import { crearTareasInventadas } from './inventadas';
import { pedirLasDeAlgunDia, pedirLasDeHoy, pedirLasProximas } from './repartir';

it.each(['2027-01-02', '2026-12-31', '2027-03-28'])('el %s hay de todo', (hoy) => {
  const tareas = crearTareasInventadas(hoy);

  expect(pedirLasDeHoy(tareas, hoy)).toMatchObject({ cuantasHechas: 2 });
  expect(pedirLasDeHoy(tareas, hoy).pendientes).toHaveLength(5);
  expect(pedirLasProximas(tareas, hoy).length).toBeGreaterThan(0);
  expect(pedirLasDeAlgunDia(tareas).length).toBeGreaterThan(0);
});
