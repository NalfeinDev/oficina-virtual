import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';

import { CampoDeSeisCifras } from './CampoDeSeisCifras';

function pintar(estado: { estaComprobando?: boolean; haFallado?: boolean } = {}) {
  const alCompletar = vi.fn<() => void>();

  function Prueba() {
    const [valor, setValor] = useState('');
    return (
      <CampoDeSeisCifras
        ref={null}
        name="codigo"
        etiqueta="Código"
        valor={valor}
        alCambiar={setValor}
        alPerderElFoco={() => {}}
        alCompletar={alCompletar}
        estaComprobando={false}
        haFallado={false}
        {...estado}
      />
    );
  }

  const { container } = render(<Prueba />);
  const campo = within(container).getByLabelText('Código');
  const leerCasillas = () =>
    [...container.querySelectorAll('[data-casilla]')].map((casilla) => casilla.textContent);
  const leerActual = () =>
    [...container.querySelectorAll('[data-casilla]')].findIndex((casilla) =>
      casilla.hasAttribute('data-actual'),
    );
  return { campo, alCompletar, leerCasillas, leerActual, container };
}

it('es un solo campo, y cada cifra se ve en su casilla', async () => {
  const { campo, leerCasillas, leerActual } = pintar();
  expect(screen.getAllByRole('textbox')).toEqual([campo]);
  expect(leerActual()).toBe(0);

  await userEvent.type(campo, '12a3');

  expect(leerCasillas()).toEqual(['1', '2', '3', '', '', '']);
  expect(leerActual()).toBe(3);

  await userEvent.type(campo, '{Backspace}');
  expect(leerCasillas()).toEqual(['1', '2', '', '', '', '']);
});

it.each(['123456', '123 456', ' 123-456 ', '1234567'])(
  'pegar «%s» las rellena y avisa una vez',
  async (texto) => {
    const { campo, alCompletar } = pintar();
    await userEvent.click(campo);
    await userEvent.paste(texto);

    expect(campo).toHaveValue('123456');
    expect(alCompletar).toHaveBeenCalledOnce();

    await userEvent.type(campo, '7');
    expect(campo).toHaveValue('123456');
    expect(alCompletar).toHaveBeenCalledOnce();
  },
);

it('el cursor va siempre detrás de la última cifra', async () => {
  const { campo, leerCasillas } = pintar();
  await userEvent.type(campo, '123');

  await userEvent.type(campo, '4', { initialSelectionStart: 0, initialSelectionEnd: 0 });

  expect(leerCasillas().join('')).toBe('1234');
});

it('mientras se comprueba no se puede escribir', async () => {
  const { campo } = pintar({ estaComprobando: true });
  await userEvent.type(campo, '1');

  expect(campo).toHaveValue('');
});

it('solo se agita si ha fallado', () => {
  expect(pintar().container.querySelector('[data-agitado]')).toBeNull();
  expect(pintar({ haFallado: true }).container.querySelector('[data-agitado]')).not.toBeNull();
});
