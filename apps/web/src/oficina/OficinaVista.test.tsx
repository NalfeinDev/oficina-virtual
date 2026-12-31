import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import { ponerColoresDelTema, quitarColoresDelTema } from '../pruebas/colores-de-prueba';
import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { simularWebGL } from '../pruebas/simular-webgl';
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

describe('si la escena no se puede dibujar', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    quitarColoresDelTema();
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['sin WebGL', null, FALLOS.sinWebGL.explicacion],
    ['con WebGL', { getExtension: () => null }, FALLOS.vistaDetenida.explicacion],
  ])('%s lo cuenta en su sitio y la lista sigue', (_, contexto, explicacion) => {
    simularWebGL(contexto);
    render(<Oficina />);

    expect(screen.getByRole('alert')).toHaveTextContent(explicacion);
    expect(screen.getByRole('navigation', { name: 'Departamentos' })).toBeVisible();
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
  });

  it.each([
    ['plegada', 390],
    ['abierta', 1600],
  ])('sin WebGL y con la lista %s, el botón lleva al primer departamento', async (_, ancho) => {
    vi.stubGlobal('innerWidth', ancho);
    simularWebGL(null);
    render(<Oficina />);
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Ver los departamentos' }));

    expect(screen.getByRole('button', { name: 'Departamentos' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('link', { name: 'Coordinación de mi vida' })).toHaveFocus();
  });

  it('al reintentar vuelve la escena', async () => {
    simularWebGL({ getExtension: () => null });
    render(<Oficina />);
    ponerColoresDelTema();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(screen.getByRole('figure')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
