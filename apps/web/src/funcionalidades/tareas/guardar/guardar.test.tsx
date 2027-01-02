import { act, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fallarCon, sinConexion } from '../../../pruebas/api-simulada';
import { guardar } from '../../../pruebas/guardadas-de-prueba';
import { servidorSimulado } from '../../../pruebas/servidor-simulado';
import {
  buscarCajita,
  crear,
  HOY,
  MEDIODIA,
  pintarTareas,
} from '../../../pruebas/tareas-de-prueba';
import { oficinaSimulada } from '../../../pruebas/tareas-simuladas';

const MS_QUE_TARDA = 300;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
});
afterEach(() => {
  vi.useRealTimers();
});

const verGuardadas = () => oficinaSimulada.guardadas.tareas;
const esperarEnvios = (cuantos: number) =>
  waitFor(() => expect(oficinaSimulada.recibidos).toHaveLength(cuantos));
const buscarPorHacer = (texto: string) =>
  screen.getByRole('button', { name: new RegExp(`^Hecha: ${texto}`) });
const buscarAviso = () => within(screen.getByRole('alert'));

function fallarAlGuardar(responder: () => Response | Promise<Response>) {
  servidorSimulado.use(http.post('*/api/tareas/cambios', responder, { once: true }));
}

async function apuntar(usuaria: ReturnType<typeof pintarTareas>['usuaria'], texto: string) {
  await usuaria.type(screen.getByRole('textbox', { name: /^Apunta algo/ }), `${texto}{Enter}`);
}

describe('lo que se hace', () => {
  it('se ve al momento y se guarda por detrás', async () => {
    const { usuaria } = pintarTareas([]);
    await apuntar(usuaria, 'Regar las plantas');
    expect(screen.getAllByText('Regar las plantas').length).toBeGreaterThan(0);

    await esperarEnvios(1);
    expect(verGuardadas()).toMatchObject([{ texto: 'Regar las plantas', dia: HOY, version: 1 }]);
  });

  it('completar guarda el día y la hora, y deshacerlo lo devuelve', async () => {
    const { usuaria } = pintarTareas([crear('Regar')]);
    await usuaria.click(buscarPorHacer('Regar'));
    await esperarEnvios(1);
    expect(verGuardadas()).toMatchObject([{ hechaEl: HOY, hechaALas: '12:00', version: 2 }]);

    await usuaria.click(buscarPorHacer('Regar'));
    await esperarEnvios(2);
    expect(verGuardadas()[0]).not.toHaveProperty('hechaEl');
    expect(oficinaSimulada.recibidos[1]?.guardar).toMatchObject([{ version: 2 }]);
  });

  it('borrar se deshace también en la oficina', async () => {
    const tarea = crear('Regar');
    const { usuaria } = pintarTareas([tarea], { direccion: `/?tarea=${tarea.id}` });
    await usuaria.click(screen.getByRole('button', { name: 'Borrar' }));
    await esperarEnvios(1);
    expect(verGuardadas()).toEqual([]);

    await usuaria.click(await screen.findByRole('button', { name: 'Deshacer' }));
    await esperarEnvios(2);
    expect(verGuardadas()).toMatchObject([{ id: tarea.id, texto: 'Regar' }]);
  });
});

describe('si falla al guardar', () => {
  it('vuelve como estaba, lo cuenta su agente y se puede repetir', async () => {
    fallarAlGuardar(sinConexion);
    const { usuaria } = pintarTareas([crear('Regar')]);
    await usuaria.click(buscarPorHacer('Regar'));

    expect(await buscarAviso().findByText(/¿probamos otra vez\?$/)).toBeVisible();
    expect(buscarAviso().getByText('Regar')).toBeVisible();
    expect(buscarPorHacer('Regar')).toHaveAttribute('aria-pressed', 'false');

    await usuaria.click(buscarAviso().getByRole('button', { name: 'Probar otra vez' }));
    await esperarEnvios(1);
    expect(verGuardadas()).toMatchObject([{ hechaEl: HOY }]);
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('lo que se estaba apuntando no se pierde', async () => {
    fallarAlGuardar(sinConexion);
    const { usuaria } = pintarTareas([]);
    await apuntar(usuaria, 'Llamar al fontanero');
    expect(await buscarAviso().findByText('Llamar al fontanero')).toBeVisible();

    await usuaria.click(buscarAviso().getByRole('button', { name: 'Dejarlo' }));
    expect(screen.queryByText('Llamar al fontanero')).toBeNull();
    expect(oficinaSimulada.recibidos).toEqual([]);
  });

  it.each([
    ['NO_ENCONTRADO', /^Esto ya no está/],
    ['DEMASIADAS_TAREAS', 'Mensaje de DEMASIADAS_TAREAS.'],
  ] as const)('con %s no se ofrece repetir', async (codigo, frase) => {
    fallarAlGuardar(fallarCon(codigo));
    const { usuaria } = pintarTareas([crear('Regar')]);
    await usuaria.click(buscarPorHacer('Regar'));

    expect(await buscarAviso().findByText(frase)).toBeVisible();
    expect(buscarAviso().queryByRole('button', { name: 'Probar otra vez' })).toBeNull();
    await usuaria.click(buscarAviso().getByRole('button', { name: 'Vale' }));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('si no llegó a apuntarse y se deshace, no hay nada que mandar', async () => {
    fallarAlGuardar(async () => {
      await delay(MS_QUE_TARDA);
      return sinConexion();
    });
    const { usuaria } = pintarTareas([]);
    await apuntar(usuaria, 'Llamar al fontanero');
    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));

    expect(await buscarAviso().findByText('Llamar al fontanero')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Hecha: Llamar/ })).toBeNull();
    expect(oficinaSimulada.recibidos).toEqual([]);
  });

  it('la cajita de deshacer se quita: ya no hay nada que deshacer', async () => {
    fallarAlGuardar(sinConexion);
    const tarea = crear('Regar');
    const { usuaria } = pintarTareas([tarea], { direccion: `/?tarea=${tarea.id}` });
    await usuaria.click(screen.getByRole('button', { name: 'Borrar' }));
    await buscarAviso().findByText(/¿probamos otra vez\?$/);
    expect(buscarCajita()).toBeNull();
    expect(buscarPorHacer('Regar')).toBeVisible();
  });
});

describe('con dos dispositivos', () => {
  it('al volver a la pestaña se ve lo del otro', async () => {
    pintarTareas([crear('Regar')]);
    oficinaSimulada.guardadas = guardar(crear('Desde el móvil'));
    act(() => {
      window.dispatchEvent(new Event('visibilitychange'));
    });

    expect(await screen.findByRole('button', { name: /^Hecha: Desde el móvil/ })).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Hecha: Regar/ })).toBeNull();
  });

  it('si los dos cambian la misma, se queda lo último y Kiro lo dice', async () => {
    const tarea = crear('Regar');
    const { usuaria } = pintarTareas([tarea]);
    oficinaSimulada.cambiadasEnOtroSitio = [tarea.id];
    await usuaria.click(buscarPorHacer('Regar'));

    expect(await buscarAviso().findByText(/lo habías cambiado en otro sitio/)).toBeVisible();
    expect(buscarPorHacer('Regar')).toHaveAttribute('aria-pressed', 'true');
    await usuaria.click(buscarAviso().getByRole('button', { name: 'Vale' }));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });
});

it('al mirar un mes lejano se pide su año, junto con lo de siempre', async () => {
  const pedidos: string[] = [];
  const guardadas = guardar(crear('Revisión', { dia: '2025-06-10' }));
  servidorSimulado.use(
    http.get('*/api/tareas', ({ request }) => {
      pedidos.push(new URL(request.url).search);
      return HttpResponse.json(guardadas);
    }),
  );
  pintarTareas([], { direccion: '/calendario?dia=2025-06-10' });

  expect(
    await screen.findByRole('gridcell', { name: 'Martes 10 de junio: Revisión' }),
  ).toBeVisible();
  expect(pedidos).toEqual(
    expect.arrayContaining([
      '?desde=2025-01-01&hasta=2025-12-31',
      '?desde=2026-09-24&hasta=2027-09-19',
    ]),
  );
});

it('una cuenta nueva empieza con el saludo de Kiro, sin parecer que falta algo', async () => {
  const { usuaria } = pintarTareas([]);
  expect(screen.getByText(/Escríbelo como te salga/)).toBeVisible();

  await apuntar(usuaria, 'Regar las plantas');
  expect(screen.queryByText(/Escríbelo como te salga/)).toBeNull();
});
