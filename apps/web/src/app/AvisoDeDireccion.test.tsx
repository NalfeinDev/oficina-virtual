import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { AvisoDeDireccion } from './AvisoDeDireccion';
import { VIENE_DE_UNA_DIRECCION_DESCONOCIDA } from './DireccionDesconocida';

const TEXTO = /Esa dirección no existe/;

function pintarCon(state: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/', state }]}>
      <AvisoDeDireccion />
    </MemoryRouter>,
  );
}

it('avisa a quien viene de una dirección que no existe, hasta que lo cierra', async () => {
  pintarCon(VIENE_DE_UNA_DIRECCION_DESCONOCIDA);
  expect(screen.getByText(TEXTO)).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Entendido' }));

  expect(screen.queryByText(TEXTO)).not.toBeInTheDocument();
});

it('a quien entra bien no le dice nada', () => {
  pintarCon(null);

  expect(screen.queryByText(TEXTO)).not.toBeInTheDocument();
});
