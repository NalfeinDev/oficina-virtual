import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { OficinaVista } from './OficinaVista';

prepararLienzo();

function Oficina() {
  return (
    <MemoryRouter>
      <OficinaVista elegido={undefined} claveDelViaje="inicio" alElegir={() => {}} />
    </MemoryRouter>
  );
}

it('al repintarse conserva el mismo lienzo', () => {
  const { rerender } = render(<Oficina />);
  const lienzo = screen.getByRole('figure').querySelector('canvas');
  expect(lienzo).not.toBeNull();

  rerender(<Oficina />);

  expect(screen.getByRole('figure').querySelector('canvas')).toBe(lienzo);
});
