import { expect, it } from 'vitest';

import { crearTareasInventadas } from './inventadas';
import { pedirElDia, pedirLasDeAlgunDia, pedirLasProximas } from './repartir';

it.each(['2027-01-02', '2026-12-31', '2027-03-28'])('el %s hay de todo', (hoy) => {
  const tareas = crearTareasInventadas(hoy);
  const { pendientes, pasadas, cuantasHechas } = pedirElDia(tareas, hoy, {
    dia: hoy,
    hora: '08:00',
  });

  expect([pendientes.length, pasadas.length, cuantasHechas]).toEqual([5, 1, 1]);
  expect(pedirLasProximas(tareas, hoy).length).toBeGreaterThan(0);
  expect(pedirLasDeAlgunDia(tareas).length).toBeGreaterThan(0);
});
