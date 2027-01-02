import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { crear, enLaCajita, MEDIODIA, pintarTareas } from '../../../pruebas/tareas-de-prueba';
import type { Tarea } from '../tarea';

const MARTES = '2027-01-05';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
  simularVentana({ esEstrecha: false });
});
afterEach(() => {
  vi.useRealTimers();
});

function simularVentana({ esEstrecha }: { esEstrecha: boolean }) {
  vi.stubGlobal('matchMedia', (consulta: string) =>
    Object.assign(new EventTarget(), {
      matches: consulta.includes('max-width') ? esEstrecha : !esEstrecha,
    }),
  );
}

const pintar = (tareas: Tarea[], direccion = '/') => pintarTareas(tareas, { direccion });

async function abrir(tareas: Tarea[], nombre = tareas[0]?.texto ?? '') {
  const pintada = pintar(tareas);
  await pintada.usuaria.click(screen.getByRole('button', { name: nombre }));
  return pintada;
}

const buscarFicha = () => within(screen.getByRole('region', { name: 'La tarea' }));
const esperarAQueSeCierre = () =>
  waitFor(() => expect(screen.queryByRole('region', { name: 'La tarea' })).toBeNull());

describe('abrir y volver', () => {
  it.each([false, true])('Esc vuelve a la misma tarea; en el móvil: %s', async (esEstrecha) => {
    simularVentana({ esEstrecha });
    const { usuaria } = await abrir([crear('Regar')]);
    expect(buscarFicha().getByRole('heading', { name: 'Regar' })).toBeVisible();

    await usuaria.keyboard('{Escape}');
    await esperarAQueSeCierre();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Regar' })).toHaveFocus());
  });

  it('la flecha y el botón de atrás vuelven a la lista', async () => {
    const { usuaria, router } = await abrir([crear('Regar')]);
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Volver a la lista' }));
    await esperarAQueSeCierre();

    await usuaria.click(screen.getByRole('button', { name: 'Regar' }));
    expect(buscarFicha().getByRole('heading', { name: 'Regar' })).toBeVisible();
    await act(() => router.navigate(-1));
    await esperarAQueSeCierre();
  });

  it('si se entra directamente a ella, volver lleva a la lista', async () => {
    const tarea = crear('Regar');
    const { usuaria, router } = pintar([tarea], `/?tarea=${tarea.id}`);
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Volver a la lista' }));
    await esperarAQueSeCierre();
    expect(router.state.location.search).toBe('');
  });

  it('si la tarea ya no existe, se ve la lista', () => {
    pintar([crear('Regar')], '/?tarea=otra');
    expect(screen.queryByRole('region', { name: 'La tarea' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Regar' })).toBeVisible();
  });

  it('Esc en el globo del día cierra el globo, no la ficha', async () => {
    const { usuaria } = await abrir([crear('Regar')]);
    await usuaria.click(buscarFicha().getByRole('button', { name: /^Día/ }));
    expect(screen.getByRole('dialog', { name: '¿Qué día?' })).toBeVisible();
    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '¿Qué día?' })).toBeNull());
    expect(buscarFicha().getByRole('heading', { name: 'Regar' })).toBeVisible();
  });
});

describe('lo que enseña', () => {
  it('con todo relleno, cada dato en su línea', () => {
    const tarea = crear('Clase', {
      dia: MARTES,
      hora: '17:00',
      duracion: 60,
      repeticion: 'semana',
      descripcion: 'Aula 3.\nApuntes en https://ejemplo.test/tema.',
      apuntadaEl: '2026-12-28',
      estabaPara: '2027-01-07',
    });
    pintar([tarea], `/?tarea=${tarea.id}`);
    const ficha = buscarFicha();
    expect(ficha.getByText('Martes 5 de enero')).toBeVisible();
    expect(ficha.getByText(/^dentro de 3 días$/i)).toBeVisible();
    expect(ficha.getByText('De 17:00 a 18:00')).toBeVisible();
    expect(ficha.getByText('1 h')).toBeVisible();
    expect(ficha.getByText('Todos los martes')).toBeVisible();
    expect(ficha.getByText(/^La próxima, martes 12/)).toBeVisible();
    expect(
      ficha.getByText('La apuntaste el 28 de diciembre. Estaba para el jueves.'),
    ).toBeVisible();
    const enlace = ficha.getByRole('link', { name: 'https://ejemplo.test/tema' });
    expect(enlace).toHaveAttribute('target', '_blank');
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('una de algún día lo dice', async () => {
    const tarea = crear('Armario', { dia: undefined });
    pintar([tarea], `/?tarea=${tarea.id}`);
    expect(buscarFicha().getByText('Algún día')).toBeVisible();
  });

  it('de lo discreto, aquí sí se ve el detalle', async () => {
    await abrir([crear('Dentista', { departamento: 'salud', hora: '17:00' })], 'Cita');
    expect(buscarFicha().getByRole('heading', { name: 'Dentista' })).toBeVisible();
  });

  it('si choca, dice con cuál y lleva a ella', async () => {
    const regar = crear('Regar', { hora: '17:00', duracion: 60 });
    const { usuaria } = await abrir([regar, crear('Barrer', { hora: '17:30', duracion: 60 })]);
    await usuaria.click(buscarFicha().getByRole('button', { name: /Choca con «Barrer»/ }));
    expect(buscarFicha().getByRole('heading', { name: 'Barrer' })).toBeVisible();
  });
});

it.each([
  ['', true],
  ['@2027-01-09', false],
])('una que se repite solo choca el día que toca: «%s»', (cualDeEllas, choca) => {
  const clase = crear('Clase', { hora: '17:00', duracion: 60, repeticion: 'semana' });
  const otra = crear('Barrer', { hora: '17:30', duracion: 60 });
  pintar([clase, otra], `/?tarea=${clase.id}${cualDeEllas}`);
  expect(buscarFicha().queryByText('Choca con «Barrer»') !== null).toBe(choca);
});

describe('lo que se hace desde ella', () => {
  it('se completa y se vuelve a dejar pendiente', async () => {
    const { usuaria } = await abrir([crear('Regar')]);
    const hecha = buscarFicha().getByRole('button', { name: /^Hecha: / });
    await usuaria.click(hecha);
    expect(buscarFicha().getByRole('button', { name: /^Hecha: / })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await usuaria.click(buscarFicha().getByRole('button', { name: /^Hecha: / }));
    expect(buscarFicha().getByRole('button', { name: /^Hecha: / })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('al cambiar el día sigue abierta y dice para cuándo estaba', async () => {
    const { usuaria } = await abrir([crear('Regar')]);
    await usuaria.click(buscarFicha().getByRole('button', { name: /^Día/ }));
    await usuaria.click(screen.getByRole('button', { name: 'Mañana' }));
    expect(enLaCajita().getByText('Regar, a mañana')).toBeVisible();
    expect(buscarFicha().getByText(/Estaba para hoy\.$/)).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarFicha().queryByText(/Estaba para/)).toBeNull();
  });

  it('al borrarla vuelve a la lista, con aviso y deshacer', async () => {
    const { usuaria } = await abrir([crear('Regar')]);
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Borrar' }));
    await esperarAQueSeCierre();
    expect(enLaCajita().getByText('Borrada: Regar')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Regar' })).toBeNull();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByRole('button', { name: 'Regar' })).toBeVisible();
  });

  it('al borrar una que se repite, borra esa, y desde la cajita, todas', async () => {
    const { usuaria } = await abrir([crear('Regar', { repeticion: 'semana' })]);
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Borrar' }));
    expect(enLaCajita().getByText('Borrada la de hoy')).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: 'Borrar todas' }));
    expect(enLaCajita().getByText('Borradas todas')).toBeVisible();
  });

  it('si se mueven todas las que se repiten, la ficha sigue en la misma', async () => {
    const { usuaria } = await abrir([crear('Regar', { repeticion: 'semana' })]);
    await usuaria.click(buscarFicha().getByRole('button', { name: /^Día/ }));
    await usuaria.click(screen.getByRole('button', { name: 'Mañana' }));
    await usuaria.click(screen.getByRole('button', { name: 'Pasar todas al domingo' }));
    expect(buscarFicha().getByText('Todos los domingos')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarFicha().getByText('Todos los sábados')).toBeVisible();
  });
});

describe('en el mes', () => {
  it('pinchar una en su casilla la abre sin cambiar el día elegido', async () => {
    const { usuaria } = pintar([crear('Regar', { dia: '2027-01-07' })], '/calendario');
    await usuaria.click(screen.getByRole('button', { name: 'Regar' }));
    expect(buscarFicha().getByRole('heading', { name: 'Regar' })).toBeVisible();
    expect(screen.getByRole('gridcell', { selected: true })).toHaveAccessibleName(/^Sábado 2 /);
  });

  it('en el móvil, sale a pantalla completa', async () => {
    simularVentana({ esEstrecha: true });
    const { usuaria } = pintar([crear('Regar')], '/calendario');
    const delDia = within(screen.getByRole('region', { name: /^Hoy|^Sábado 2/ }));
    await usuaria.click(delDia.getByRole('button', { name: 'Regar' }));
    const pantalla = screen.getByRole('dialog', { name: 'La tarea' });
    expect(within(pantalla).getByRole('heading', { name: 'Regar' })).toBeVisible();
  });
});
