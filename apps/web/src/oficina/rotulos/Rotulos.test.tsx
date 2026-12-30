import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { create } from '@react-three/test-renderer';
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { CamaraCompleta } from '../camara/CamaraCompleta';
import { ColocarRotulos } from './ColocarRotulos';
import { Rotulos } from './Rotulos';

async function colocarEn(width: number, height: number) {
  const contenedor = createRef<HTMLDivElement>();
  render(<Rotulos contenedor={contenedor} />);
  const { advanceFrames, unmount } = await create(
    <>
      <CamaraCompleta />
      <ColocarRotulos contenedor={contenedor} />
    </>,
    { orthographic: true, width, height },
  );
  await advanceFrames(1, 0);
  await unmount();
  return contenedor.current;
}

function leerSitio(rotulo: Element | undefined) {
  if (!(rotulo instanceof HTMLElement)) throw new Error('Falta el rótulo');
  const [x, y] = [...rotulo.style.transform.matchAll(/-?[\d.]+(?=px)/g)].map(Number);
  return { x: x ?? NaN, y: y ?? NaN };
}

describe('rótulos', () => {
  it('cada uno lleva el nombre del personaje y del departamento', () => {
    render(<Rotulos contenedor={createRef()} />);

    for (const { avatar, nombre } of Object.values(FICHAS_DE_DEPARTAMENTOS)) {
      expect(screen.getByText(avatar)).toBeInTheDocument();
      expect(screen.getByText(nombre)).toBeInTheDocument();
    }
  });

  it('los lectores de pantalla se los saltan', async () => {
    expect(await colocarEn(1440, 900)).toHaveAttribute('aria-hidden', 'true');
  });

  it('siguen el plano: creativos arriba, salud abajo, hogar a la izquierda', async () => {
    const contenedor = await colocarEn(1440, 900);
    const sitio = (id: (typeof DEPARTAMENTOS)[number]) =>
      leerSitio(contenedor?.children[DEPARTAMENTOS.indexOf(id)]);

    expect(sitio('coordinacion').x).toBeCloseTo(720);
    expect(sitio('creativos').y).toBeLessThan(sitio('coordinacion').y);
    expect(sitio('salud').y).toBeGreaterThan(sitio('coordinacion').y);
    expect(sitio('hogar').x).toBeLessThan(sitio('coordinacion').x);
    expect(sitio('mascota').x).toBeGreaterThan(sitio('coordinacion').x);
  });

  it.each([
    [1440, 900, 'completo'],
    [700, 900, 'corto'],
  ])('en %i × %i el formato es %s', async (width, height, formato) => {
    expect(await colocarEn(width, height)).toHaveAttribute('data-formato', formato);
  });

  it('si React los vuelve a pintar, siguen colocados', async () => {
    const contenedor = createRef<HTMLDivElement>();
    const { rerender } = render(<Rotulos contenedor={contenedor} />);
    const escena = await create(<ColocarRotulos contenedor={contenedor} />);
    await escena.advanceFrames(1, 0);
    const antes = contenedor.current?.outerHTML;

    rerender(<Rotulos contenedor={contenedor} />);
    await escena.update(<ColocarRotulos contenedor={contenedor} />);

    expect(antes).toContain('translate(');
    expect(contenedor.current?.outerHTML).toBe(antes);
    await escena.unmount();
  });

  it('la escena funciona aunque los rótulos todavía no estén', async () => {
    const { advanceFrames, unmount } = await create(<ColocarRotulos contenedor={createRef()} />);

    await expect(advanceFrames(1, 0)).resolves.not.toThrow();
    await unmount();
  });
});
