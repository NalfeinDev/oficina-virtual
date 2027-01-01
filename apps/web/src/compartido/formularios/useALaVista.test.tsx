import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useALaVista } from './useALaVista';

const mostrar = vi.fn<Element['scrollIntoView']>();
let hueco: EventTarget & { scale: number };

function Bloque({ mensaje }: { mensaje?: string }) {
  return (
    <div {...useALaVista(mensaje)}>
      <input aria-label="Correo" />
    </div>
  );
}

beforeEach(() => {
  hueco = Object.assign(new EventTarget(), { scale: 1 });
  vi.stubGlobal('visualViewport', hueco);
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(mostrar);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  mostrar.mockReset();
});

const salirElTeclado = () => {
  act(() => void hueco.dispatchEvent(new Event('resize')));
};

it('al salir el teclado enseña el campo en el que se escribe, con lo justo', () => {
  render(<Bloque />);
  screen.getByLabelText('Correo').focus();

  salirElTeclado();

  expect(mostrar).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
});

it('si se escribe en otro sitio, no mueve la página', () => {
  const { rerender } = render(<Bloque />);

  salirElTeclado();
  rerender(<Bloque mensaje="Falta algo" />);

  expect(mostrar).not.toHaveBeenCalled();
});

it('al ampliar con los dedos tampoco la mueve', () => {
  render(<Bloque />);
  screen.getByLabelText('Correo').focus();
  hueco.scale = 2;

  salirElTeclado();

  expect(mostrar).not.toHaveBeenCalled();
});

it('cuando sale un error, también se ve', () => {
  const { rerender } = render(<Bloque />);
  screen.getByLabelText('Correo').focus();

  rerender(<Bloque mensaje="Falta algo" />);

  expect(mostrar).toHaveBeenCalledOnce();
});
