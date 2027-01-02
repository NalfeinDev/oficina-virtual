import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';

import { PanelDeTareas } from '../funcionalidades/tareas/PanelDeTareas';
import { ConConsultas } from '../pruebas/con-consultas';
import { PanelDeDepartamento } from './PanelDeDepartamento';

vi.mock(import('../funcionalidades/tareas/PanelDeTareas'));

it('si falla lo de dentro, lo cuenta Kiro y el panel se puede cerrar o reintentar', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(PanelDeTareas).mockImplementation(() => {
    throw new Error('detalle interno');
  });
  const alCerrar = vi.fn<() => void>();
  render(
    <ConConsultas>
      <MemoryRouter>
        <PanelDeDepartamento elegido="salud" alApuntar={vi.fn<() => void>()} alCerrar={alCerrar} />
      </MemoryRouter>
    </ConConsultas>,
  );
  const panel = screen.getByRole('dialog', { name: 'Salud y bienestar' });
  expect(await within(panel).findByRole('alert')).toHaveTextContent('Kiro');
  expect(panel).not.toHaveTextContent('detalle interno');

  await userEvent.click(within(panel).getByRole('button', { name: 'Cerrar el panel' }));
  expect(alCerrar).toHaveBeenCalledOnce();

  vi.mocked(PanelDeTareas).mockImplementation(() => <p>Ya funciona</p>);
  await userEvent.click(within(panel).getByRole('button', { name: 'Reintentar' }));
  expect(within(panel).getByText('Ya funciona')).toBeInTheDocument();
  expect(within(panel).queryByRole('alert')).not.toBeInTheDocument();
});
