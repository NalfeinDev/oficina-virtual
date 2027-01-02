import { type Aprendido, esquemaAprender } from '@oficina/contratos/tareas/aprendido';
import {
  type CambiosDeTareas,
  esquemaCambiosDeTareas,
  type Tareas,
} from '@oficina/contratos/tareas/tarea';
import { http, HttpResponse } from 'msw';

import {
  aplicarCambios,
  ponerVersiones,
  SIN_TAREAS,
} from '../funcionalidades/tareas/datos/guardadas';

interface Oficina {
  guardadas: Tareas;
  aprendido: Aprendido['palabras'];
  recibidos: CambiosDeTareas[];
  cambiadasEnOtroSitio: string[];
}

const crearOficina = (): Oficina => ({
  guardadas: SIN_TAREAS,
  aprendido: {},
  recibidos: [],
  cambiadasEnOtroSitio: [],
});

export const oficinaSimulada = crearOficina();

export function vaciarOficinaSimulada() {
  Object.assign(oficinaSimulada, crearOficina());
}

export const API_DE_TAREAS = [
  http.get('*/api/tareas', () => HttpResponse.json(oficinaSimulada.guardadas)),
  http.post('*/api/tareas/cambios', async ({ request }) => {
    const cambios = esquemaCambiosDeTareas.parse(await request.json());
    const { guardar, quitar, soltar } = ponerVersiones(cambios, ({ version }) => version + 1);
    oficinaSimulada.recibidos.push(cambios);
    oficinaSimulada.guardadas = aplicarCambios(oficinaSimulada.guardadas, {
      guardar,
      quitar,
      soltar,
    });
    return HttpResponse.json({
      versiones: [
        ...[...guardar, ...quitar].map(({ id, version }) => ({ id, version })),
        ...soltar.map(({ id }) => ({ id, version: 0 })),
      ],
      cambiadasEnOtroSitio: oficinaSimulada.cambiadasEnOtroSitio,
    });
  }),
  http.get('*/api/tareas/aprendido', () =>
    HttpResponse.json({ palabras: oficinaSimulada.aprendido }),
  ),
  http.put('*/api/tareas/aprendido', async ({ request }) => {
    const { palabras } = esquemaAprender.parse(await request.json());
    oficinaSimulada.aprendido = { ...oficinaSimulada.aprendido, ...palabras };
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete('*/api/tareas/aprendido', () => {
    oficinaSimulada.aprendido = {};
    return new HttpResponse(null, { status: 204 });
  }),
];
