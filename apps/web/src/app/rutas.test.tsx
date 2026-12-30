import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { rutas } from './rutas';

prepararLienzo();
beforeAll(() => import('./PaginaOficina'));
beforeEach(() => {
  vi.stubGlobal('innerWidth', 1920);
});

async function abrir(direccion: string) {
  const enrutador = createMemoryRouter(rutas, { initialEntries: [direccion] });
  render(<RouterProvider router={enrutador} />);
  await screen.findByRole('heading', { level: 1 });
  return enrutador;
}

const buscarElegido = () => screen.queryByRole('link', { current: 'page' })?.textContent;

it('en la raíz avisa de que está abriendo y enseña la oficina', async () => {
  render(<RouterProvider router={createMemoryRouter(rutas, { initialEntries: ['/'] })} />);

  expect(screen.getByText('Abriendo la oficina…')).toBeVisible();
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(NOMBRE_APLICACION);
  expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBeInTheDocument();
});

describe('dirección de cada departamento', () => {
  it('al abrirla directamente, ese es el elegido', async () => {
    await abrir('/estudios');

    expect(buscarElegido()).toBe('UOC y entregas');
  });

  it('elegir la cambia, atrás la deshace y la oficina no se desmonta', async () => {
    const usuaria = userEvent.setup();
    const enrutador = await abrir('/');
    const figura = screen.getByRole('figure', { name: /nueve zonas/ });

    await usuaria.click(screen.getByRole('link', { name: 'Gastos y ahorro' }));
    expect(enrutador.state.location.pathname).toBe('/gastos');
    await act(() => enrutador.navigate(-1));
    expect(buscarElegido()).toBeUndefined();
    await act(() => enrutador.navigate(1));
    expect(buscarElegido()).toBe('Gastos y ahorro');

    expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBe(figura);
  });

  it.each([
    ['Esc', () => userEvent.keyboard('{Escape}')],
    [
      'el botón',
      () => userEvent.click(screen.getByRole('button', { name: 'Ver toda la oficina' })),
    ],
    [
      'cerrar el panel',
      () => userEvent.click(screen.getByRole('button', { name: 'Cerrar el panel' })),
    ],
  ])('%s quita la selección', async (_, quitar) => {
    const enrutador = await abrir('/gastos');
    await quitar();

    expect(enrutador.state.location.pathname).toBe('/');
    expect(buscarElegido()).toBeUndefined();
  });
});

describe('direcciones que no existen', () => {
  it.each(['/marketing', '/Salud', '/salud/otra/cosa'])(
    '%s lleva a la oficina con un aviso que se puede cerrar',
    async (direccion) => {
      const enrutador = await abrir(direccion);

      expect(enrutador.state.location.pathname).toBe('/');
      expect(screen.getByText(/Esa dirección no existe/)).toBeVisible();
      await userEvent.click(screen.getByRole('button', { name: 'Entendido' }));
      expect(screen.queryByText(/Esa dirección no existe/)).not.toBeInTheDocument();
    },
  );

  it('una dirección buena no avisa de nada', async () => {
    await abrir('/salud');

    expect(screen.queryByText(/Esa dirección no existe/)).not.toBeInTheDocument();
  });
});
