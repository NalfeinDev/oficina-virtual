import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { fallarCon, simularSesion } from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';

const { importarLaOficina } = vi.hoisted(() => ({
  importarLaOficina: vi.fn<() => Promise<() => null>>(),
}));
vi.mock('./importar-la-oficina', () => ({ importarLaOficina }));

it('la oficina se trae al empezar a escribir, no antes', async () => {
  importarLaOficina.mockResolvedValue(() => null);
  simularSesion(fallarCon('SIN_SESION'));
  pintarRutas('/entrar');
  const correo = await screen.findByLabelText('Correo');
  expect(importarLaOficina).not.toHaveBeenCalled();

  await userEvent.type(correo, 'v');

  await waitFor(() => expect(importarLaOficina).toHaveBeenCalled());
});

it('si no llega, se sigue escribiendo como si nada', async () => {
  importarLaOficina.mockRejectedValue(new TypeError('Failed to fetch'));
  simularSesion(fallarCon('SIN_SESION'));
  pintarRutas('/entrar');

  await userEvent.type(await screen.findByLabelText('Correo'), 'vera');

  expect(screen.getByLabelText('Correo')).toHaveValue('vera');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
