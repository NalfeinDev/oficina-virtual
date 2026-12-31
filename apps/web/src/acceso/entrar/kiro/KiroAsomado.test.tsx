import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { KiroAsomado } from './KiroAsomado';

afterEach(() => {
  vi.restoreAllMocks();
});

it('deja de respirar mientras la pestaña está oculta', () => {
  const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const { container } = render(<KiroAsomado />);
  const respiracion = container.querySelector('[data-respiracion]');
  expect(respiracion).toHaveStyle({ animationPlayState: 'running' });

  oculta.mockReturnValue(true);
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });

  expect(respiracion).toHaveStyle({ animationPlayState: 'paused' });
});
