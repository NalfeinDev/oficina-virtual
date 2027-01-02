import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { fallarCon } from '../pruebas/api-simulada';
import { ConConsultas } from '../pruebas/con-consultas';
import { servidorSimulado } from '../pruebas/servidor-simulado';
import { PanelDeDepartamento } from './PanelDeDepartamento';

function Oficina({ alEmpezar }: { alEmpezar?: Departamento }) {
  const [elegido, setElegido] = useState<Departamento | undefined>(alEmpezar);
  return (
    <MemoryRouter>
      <ConConsultas>
        <button type="button" onClick={() => setElegido('salud')}>
          Ir a salud
        </button>
        <button type="button" onClick={() => setElegido('gastos')}>
          Ir a gastos
        </button>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- hace de escena */}
        <div role="application" tabIndex={0} onPointerUp={() => setElegido('hogar')} />
        <PanelDeDepartamento elegido={elegido} alCerrar={() => setElegido(undefined)} />
      </ConConsultas>
    </MemoryRouter>
  );
}

const buscarPanel = () => screen.queryByRole('dialog');

it.each(DEPARTAMENTOS)(
  'el de %s dice su nombre, saluda con su agente y deja apuntar',
  async (id) => {
    render(<Oficina alEmpezar={id} />);
    const { nombre, avatar } = FICHAS_DE_DEPARTAMENTOS[id];
    const panel = screen.getByRole('dialog', { name: nombre });

    expect(
      await within(panel).findByRole('textbox', { name: 'Apunta algo para hoy' }),
    ).toBeVisible();
    expect(panel).toHaveAccessibleDescription(
      id === 'coordinacion' ? /^Hola, soy Kiro/ : new RegExp(`soy ${avatar} `),
    );
  },
);

it('sin departamento elegido no hay panel', () => {
  render(<Oficina />);

  expect(buscarPanel()).not.toBeInTheDocument();
});

it('desde un botón el foco va al panel, y al cerrarlo vuelve', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());

  await usuaria.click(screen.getByRole('button', { name: 'Cerrar el panel' }));

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Ir a salud' })).toHaveFocus();
});

it('desde la escena el foco se queda en ella', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('application'));

  expect(await screen.findByRole('dialog', { name: 'Agenda y hogar' })).toBeInTheDocument();
  expect(screen.getByRole('application')).toHaveFocus();
});

it('al elegir otro departamento cambia el contenido del mismo panel', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina alEmpezar="salud" />);
  const panel = buscarPanel();
  await usuaria.click(screen.getByRole('button', { name: 'Ir a gastos' }));

  expect(buscarPanel()).toBe(panel);
  expect(panel).toHaveAccessibleName('Gastos y ahorro');
  await waitFor(() => expect(panel).toHaveFocus());
});

it('si la página se repinta, el panel sigue igual y no le quita el foco a nadie', async () => {
  const usuaria = userEvent.setup();
  const { rerender } = render(<Oficina alEmpezar="salud" />);
  const panel = buscarPanel();
  await usuaria.tab();
  const conFoco = document.activeElement;

  rerender(<Oficina alEmpezar="salud" />);

  expect(buscarPanel()).toBe(panel);
  expect(panel).toHaveAccessibleName('Salud y bienestar');
  expect(conFoco).toHaveFocus();
});

it('abierto desde su dirección no toma el foco, y al cerrarlo no salta a ningún sitio', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina alEmpezar="salud" />);
  expect(document.body).toHaveFocus();

  await usuaria.click(screen.getByRole('button', { name: 'Cerrar el panel' }));

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(document.body).toHaveFocus();
});

it('si el foco se ha ido a otro sitio, al cerrar el panel se queda donde está', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());
  screen.getByRole('application').focus();

  await act(async () => screen.getByRole('button', { name: 'Cerrar el panel' }).click());

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(screen.getByRole('application')).toHaveFocus();
});

it('si cambia el departamento con el foco ya dentro del panel, el foco no se mueve', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());
  await usuaria.tab();
  const cerrar = screen.getByRole('button', { name: 'Cerrar el panel' });
  expect(cerrar).toHaveFocus();

  fireEvent.click(screen.getByRole('button', { name: 'Ir a gastos' }));

  expect(buscarPanel()).toHaveAccessibleName('Gastos y ahorro');
  expect(cerrar).toHaveFocus();
});

it('si no cargan las tareas, queda su nombre y se dice', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  servidorSimulado.use(http.get('*/api/tareas', fallarCon('ERROR_INTERNO')));
  render(<Oficina alEmpezar="salud" />);
  const panel = screen.getByRole('dialog', { name: 'Salud y bienestar' });

  expect(await within(panel).findByRole('alert')).toBeVisible();
  expect(within(panel).getAllByText('Salud y bienestar')).toHaveLength(2);
});
