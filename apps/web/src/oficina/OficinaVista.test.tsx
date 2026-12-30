import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { OficinaVista } from './OficinaVista';

prepararLienzo();

it('al repintarse conserva el mismo lienzo', () => {
  const { rerender } = render(<OficinaVista />);
  const lienzo = screen.getByRole('figure').querySelector('canvas');
  expect(lienzo).not.toBeNull();

  rerender(<OficinaVista />);

  expect(screen.getByRole('figure').querySelector('canvas')).toBe(lienzo);
});
