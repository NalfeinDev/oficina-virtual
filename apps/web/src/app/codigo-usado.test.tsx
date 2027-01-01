import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import {
  responderCon,
  responderVacio,
  SESION,
  simularEnvio,
  simularSesion,
} from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';

vi.mock(import('./PaginaOficina'), () => ({ PaginaOficina: () => <h1>La oficina</h1> }));

const pulsar = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));

async function entrarConUnoDeRecuperacion(quedanCodigosDeRecuperacion: number) {
  simularSesion(responderCon({ ...SESION, quedanCodigosDeRecuperacion }));
  simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
  simularEnvio('/codigo', responderVacio);
  const pintado = pintarRutas('/entrar?volver=/gastos');
  await userEvent.type(screen.getByLabelText('Correo'), SESION.correo);
  await userEvent.type(screen.getByLabelText('Contraseña'), 'cuatro patos en bicicleta{Enter}');
  await pulsar('No tengo el móvil');
  await userEvent.type(screen.getByLabelText('Código de recuperación'), 'abcd-1234-wxyz{Enter}');
  return pintado;
}

it('tras entrar con uno de recuperación dice cuántos quedan y sigue a donde iba', async () => {
  const { enrutador } = await entrarConUnoDeRecuperacion(7);

  const titulo = await screen.findByRole('heading', { name: 'Ya estás dentro' });
  await waitFor(() => expect(titulo).toHaveFocus());
  expect(screen.getByText(/Te quedan 7 de 10\./)).toBeVisible();
  expect(screen.queryByText(/crea otros en Configuración/)).toBeNull();
  await pulsar('Seguir a la oficina');

  await waitFor(() => expect(enrutador.state.location.pathname).toBe('/gastos'));
});

it('si quedan pocos lo dice, y lleva a cambiar de móvil', async () => {
  const { enrutador } = await entrarConUnoDeRecuperacion(2);
  expect(await screen.findByText(/Te quedan solo 2 de 10\./)).toBeVisible();
  expect(screen.getByText(/crea otros en Configuración/)).toBeVisible();

  await pulsar('Cambiar de móvil');

  expect(await screen.findByRole('heading', { name: 'Cambia de móvil' })).toBeVisible();
  expect(enrutador.state.location.pathname).toBe('/configuracion/movil');
});

it('sin haber usado ninguno, va a la oficina', async () => {
  simularSesion();
  const { enrutador } = pintarRutas('/codigo-usado');

  await waitFor(() => expect(enrutador.state.location.pathname).toBe('/'));
});
