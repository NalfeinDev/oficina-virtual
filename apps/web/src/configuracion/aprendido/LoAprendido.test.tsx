import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { expect, it } from 'vitest';

import { sinConexion } from '../../pruebas/api-simulada';
import { ConConsultas } from '../../pruebas/con-consultas';
import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { oficinaSimulada } from '../../pruebas/tareas-simuladas';
import { LoAprendido } from './LoAprendido';

const pintar = () =>
  render(
    <ConConsultas>
      <LoAprendido />
    </ConConsultas>,
  );

it('sin nada aprendido no hay nada que olvidar', async () => {
  pintar();
  expect(screen.getByText('Un momento…')).toBeVisible();
  expect(await screen.findByText('Todavía nada')).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});

it('se olvida todo, después de confirmarlo', async () => {
  oficinaSimulada.aprendido = { yoga: 'salud', lana: 'hogar' };
  pintar();
  expect(await screen.findByText('2 palabras')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Olvidarlo todo' }));
  expect(oficinaSimulada.aprendido).not.toEqual({});

  const dialogo = within(await screen.findByRole('alertdialog'));
  await userEvent.click(dialogo.getByRole('button', { name: 'Olvidarlo todo' }));

  expect(await screen.findByText('Todavía nada')).toBeVisible();
  expect(oficinaSimulada.aprendido).toEqual({});
  await waitFor(() =>
    expect(screen.getByRole('heading', { name: 'Lo que Kiro ha aprendido' })).toHaveFocus(),
  );
});

it('si no se puede, lo dice y sigue ahí', async () => {
  oficinaSimulada.aprendido = { yoga: 'salud' };
  servidorSimulado.use(http.delete('*/api/tareas/aprendido', sinConexion));
  pintar();
  await screen.findByText('1 palabra');
  await userEvent.click(screen.getByRole('button', { name: 'Olvidarlo todo' }));
  const dialogo = within(await screen.findByRole('alertdialog'));
  await userEvent.click(dialogo.getByRole('button', { name: 'Olvidarlo todo' }));
  expect(await dialogo.findByText(/No hay conexión/)).toBeVisible();
  expect(oficinaSimulada.aprendido).toEqual({ yoga: 'salud' });
});
