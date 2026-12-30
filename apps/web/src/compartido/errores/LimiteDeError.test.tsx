import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';

import { LimiteDeError } from './LimiteDeError';

let estaRoto: boolean;

function Pieza() {
  if (estaRoto) throw new Error('detalle interno');
  return <button type="button">Pieza</button>;
}

const pintar = () => (
  <>
    <LimiteDeError
      renderAlternativa={(reintentar) => (
        <button type="button" onClick={reintentar}>
          Reintentar
        </button>
      )}
    >
      <Pieza />
    </LimiteDeError>
    <button type="button">Vecina</button>
  </>
);

const buscarBoton = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  estaRoto = false;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

it('si la pieza falla, solo se cambia ella y se recupera al reintentar', async () => {
  estaRoto = true;
  render(pintar());
  expect(buscarBoton('Vecina')).toBeVisible();
  expect(document.body).not.toHaveTextContent('detalle interno');

  estaRoto = false;
  await userEvent.click(buscarBoton('Reintentar'));

  expect(buscarBoton('Pieza')).toBeVisible();
  expect(buscarBoton('Pieza').parentElement).toHaveFocus();
});

it('si el foco estaba en la pieza que falla, pasa al aviso', () => {
  const { rerender } = render(pintar());
  buscarBoton('Pieza').focus();
  estaRoto = true;
  rerender(pintar());

  expect(buscarBoton('Reintentar').parentElement).toHaveFocus();
});

it('si el foco estaba en otro sitio, no se mueve', () => {
  const { rerender } = render(pintar());
  buscarBoton('Vecina').focus();
  estaRoto = true;
  rerender(pintar());

  expect(buscarBoton('Reintentar')).toBeVisible();
  expect(buscarBoton('Vecina')).toHaveFocus();
});
