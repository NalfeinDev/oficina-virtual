import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { ConConsultas } from '../../pruebas/con-consultas';
import { adelantarLasTareas, PaginaDelMesConEsqueleto } from './aparte';

it('lo que se ha adelantado se abre a la primera', async () => {
  await adelantarLasTareas();
  render(
    <ConConsultas>
      <MemoryRouter>
        <PaginaDelMesConEsqueleto />
      </MemoryRouter>
    </ConConsultas>,
  );
  expect(screen.getByRole('grid')).toBeVisible();
});
