import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { useFocoDentro } from './useFocoDentro';

function Zona() {
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  return (
    <>
      <div {...vigilarElFoco}>
        <input aria-label="Dentro" />
        <button type="button">También dentro</button>
      </div>
      <input aria-label="Fuera" />
      <output>{tieneElFoco ? 'dentro' : 'fuera'}</output>
    </>
  );
}

it('dice si el foco está dentro, y no lo pierde al moverse entre sus partes', async () => {
  render(<Zona />);
  const estado = screen.getByRole('status');
  expect(estado).toHaveTextContent('fuera');

  await userEvent.click(screen.getByLabelText('Dentro'));
  expect(estado).toHaveTextContent('dentro');
  await userEvent.click(screen.getByRole('button'));
  expect(estado).toHaveTextContent('dentro');

  await userEvent.click(screen.getByLabelText('Fuera'));
  expect(estado).toHaveTextContent('fuera');
});

it('sale también si el foco se va de la página', async () => {
  render(<Zona />);
  await userEvent.click(screen.getByLabelText('Dentro'));

  await userEvent.click(document.body);

  expect(screen.getByRole('status')).toHaveTextContent('fuera');
});
