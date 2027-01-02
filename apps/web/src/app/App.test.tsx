import { render, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';

import { fallarCon, simularSesion } from '../pruebas/api-simulada';
import { App } from './App';

it('al abrir la web sin sesión, lo primero es entrar', async () => {
  simularSesion(fallarCon('SIN_SESION'));
  render(<App />);

  expect(await screen.findByRole('button', { name: 'Entrar' })).toBeVisible();
});

it('lo que hace falta cuando algo falla se trae al acabar la carga, sin estorbarla', async () => {
  simularSesion(fallarCon('SIN_SESION'));
  const { container } = render(<App />);

  const traidas = () => [...container.querySelectorAll<HTMLImageElement>('[hidden] img')];
  expect(traidas()).toEqual([]);
  await waitFor(() => expect(traidas()).toHaveLength(6), { timeout: 2_000 });

  for (const nombre of [
    'hugo-conexion',
    'kiro-papeles',
    'ignacio-caido',
    'hugo',
    'kiro',
    'ignacio',
  ]) {
    expect(traidas().some(({ src }) => src.includes(`/${nombre}-`))).toBe(true);
  }
  expect(traidas().some(({ loading }) => loading === 'lazy')).toBe(false);
});
