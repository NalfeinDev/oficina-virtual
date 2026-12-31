import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { fallarCon, simularSesion } from '../pruebas/api-simulada';
import { App } from './App';

it('al abrir la web sin sesión, lo primero es entrar', async () => {
  simularSesion(fallarCon('SIN_SESION'));
  render(<App />);

  expect(await screen.findByRole('button', { name: 'Entrar' })).toBeVisible();
});

it('la imagen de «sin conexión» se carga al abrir, antes de que haga falta', () => {
  simularSesion(fallarCon('SIN_SESION'));
  const { container } = render(<App />);

  const imagen = container.querySelector('[hidden] img');
  expect(imagen).toHaveAttribute('src', expect.stringContaining('hugo-conexion'));
  expect(imagen).not.toHaveAttribute('loading', 'lazy');
});
