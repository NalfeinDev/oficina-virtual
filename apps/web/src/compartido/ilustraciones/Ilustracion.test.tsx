import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Escena } from './Escena';
import { Retrato } from './Retrato';

it('si no se puede descargar, quita la imagen y deja su texto al lector de pantalla', () => {
  render(<Escena nombre="hugo-conexion" />);
  fireEvent.error(screen.getByRole('img', { name: /^Hugo/ }));

  const sustituta = screen.getByRole('img', { name: /^Hugo/ });
  expect(sustituta).not.toHaveAttribute('src');
  expect(sustituta).toHaveClass('sr-only');
});

it('si era de adorno, no queda nada que leer', () => {
  const { container } = render(<Retrato de="gestiones" tamanio="pequenio" />);
  const retrato = container.querySelector('img');
  if (!retrato) throw new Error('Falta el retrato');
  fireEvent.error(retrato);

  expect(screen.queryByRole('img')).toBeNull();
  expect(container.querySelector('img')).not.toBeVisible();
});
