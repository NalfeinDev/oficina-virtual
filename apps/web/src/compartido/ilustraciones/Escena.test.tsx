import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Escena } from './Escena';
import { ESCENAS, ESCENAS_DE_RESERVA } from './escenas';

it.each(ESCENAS_DE_RESERVA)('en el móvil, %s se trae en su tamaño normal', (nombre) => {
  render(<Escena nombre={nombre} />);

  const imagen = screen.getByRole('img', { name: ESCENAS[nombre] });
  expect(imagen).toHaveAttribute('sizes', '(width < 900px) 160px, 480px');
  expect(imagen).toHaveAttribute('srcset', expect.stringMatching(/ 480w, .* 850w$/));
});
