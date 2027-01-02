import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';

import { Apariencia } from './Apariencia';

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset['tema'];
});

it('empieza en claro, y al elegir otro se aplica al momento', async () => {
  render(<Apariencia />);
  expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked();

  await userEvent.click(screen.getByRole('radio', { name: 'Oscuro' }));
  expect(screen.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
  expect(document.documentElement).toHaveAttribute('data-tema', 'oscuro');

  await userEvent.keyboard('{ArrowDown}');
  expect(screen.getByRole('radio', { name: 'Como el dispositivo' })).toBeChecked();
});
