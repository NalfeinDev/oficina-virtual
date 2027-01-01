import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { PersonajeAsomado } from './PersonajeAsomado';

afterEach(() => {
  vi.restoreAllMocks();
});

it('deja de respirar mientras la pestaña está oculta', () => {
  const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const { container } = render(<PersonajeAsomado personaje="kiro-asomado" />);
  const respiracion = container.querySelector('[data-respiracion]');
  expect(respiracion).toHaveStyle({ animationPlayState: 'running' });

  oculta.mockReturnValue(true);
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });

  expect(respiracion).toHaveStyle({ animationPlayState: 'paused' });
});

it('sin imagen de taparse, solo se asoma', () => {
  const { container } = render(<PersonajeAsomado personaje="kiro-asomado" />);

  const posturas = [...container.querySelectorAll('img')];
  expect(posturas.map(({ src }) => /kiro-\w+/.exec(src)?.[0])).toEqual(['kiro-asomado']);
});
