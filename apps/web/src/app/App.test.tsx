import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { fallarCon, simularSesion } from '../pruebas/api-simulada';
import { App } from './App';

it('al abrir la web sin sesión, lo primero es entrar', async () => {
  simularSesion(fallarCon('SIN_SESION'));
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Entrar en la oficina' })).toBeVisible();
});
