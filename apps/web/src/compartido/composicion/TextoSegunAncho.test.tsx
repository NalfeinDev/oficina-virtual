import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { simularVentanaEstrecha } from '../../pruebas/ventana-estrecha';
import { TextoSegunAncho } from './TextoSegunAncho';

const pintar = () =>
  render(
    <h1>
      <TextoSegunAncho enMovil="Corto" enOrdenador="El de siempre" />
    </h1>,
  );

it('en ordenador el lector de pantalla solo lee el de siempre', () => {
  pintar();

  expect(screen.getByRole('heading')).toHaveAccessibleName('El de siempre');
});

it('en el móvil solo lee el corto', () => {
  simularVentanaEstrecha();
  pintar();

  expect(screen.getByRole('heading')).toHaveAccessibleName('Corto');
});
