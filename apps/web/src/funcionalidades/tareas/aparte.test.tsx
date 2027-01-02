import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { crearClienteDeConsultas } from '../../compartido/api/cliente-de-consultas';
import { ConConsultas } from '../../pruebas/con-consultas';
import { adelantarLasTareas, PaginaDelMesConEsqueleto } from './aparte';

it('lo que se ha adelantado se abre a la primera', async () => {
  await adelantarLasTareas(crearClienteDeConsultas());
  render(
    <ConConsultas>
      <MemoryRouter>
        <PaginaDelMesConEsqueleto />
      </MemoryRouter>
    </ConConsultas>,
  );
  expect(await screen.findByRole('grid')).toBeVisible();
});
