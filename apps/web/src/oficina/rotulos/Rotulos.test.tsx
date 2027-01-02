import { useThree } from '@react-three/fiber';
import { create } from '@react-three/test-renderer';
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { Camara } from '../camara/Camara';
import { ColocarRotulos } from './ColocarRotulos';
import { LUGARES_CON_ROTULO } from './lugares-con-rotulo';
import { Rotulos } from './Rotulos';

const CAMARA_SIN_TECLADO = {
  elegido: undefined,
  claveDelViaje: 'inicio',
  tapadoALaIzquierda: 0,
  zonaConFoco: { current: null },
  alVerTodo: () => {},
};

const SIN_BARRA = { elegido: undefined, barra: { ancho: 0, alto: 0 } };

beforeEach(() => {
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function colocarEn(width: number, height: number, cambios = {}) {
  const contenedor = createRef<HTMLDivElement>();
  render(<Rotulos contenedor={contenedor} />);
  const { advanceFrames, unmount } = await create(
    <>
      <Camara {...CAMARA_SIN_TECLADO} />
      <ColocarRotulos contenedor={contenedor} {...SIN_BARRA} {...cambios} />
    </>,
    { orthographic: true, width, height },
  );
  await advanceFrames(1, 0);
  await unmount();
  return (id: string) => {
    const indice = LUGARES_CON_ROTULO.findIndex((lugar) => lugar.id === id);
    const rotulo = contenedor.current?.children[indice];
    if (!(rotulo instanceof HTMLElement)) throw new Error(`Falta el rótulo de ${id}`);
    const [x, y] = [...rotulo.style.transform.matchAll(/-?[\d.]+(?=px)/g)].map(Number);
    return { x: x ?? NaN, y: y ?? NaN, formato: rotulo.dataset['formato'] };
  };
}

describe('rótulos', () => {
  it('cada uno lleva su nombre, y el del personaje si lo tiene', () => {
    render(<Rotulos contenedor={createRef()} />);

    const textos = LUGARES_CON_ROTULO.flatMap(({ avatar, nombre }) =>
      avatar ? [avatar, nombre] : [nombre],
    );
    expect(textos).toHaveLength(9 * 2 + 2);
    for (const texto of textos) expect(screen.getByText(texto)).toBeInTheDocument();
  });

  it('los lectores de pantalla se los saltan', () => {
    render(<Rotulos contenedor={createRef()} />);

    expect(screen.getByText('Kiro').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('siguen el plano', async () => {
    const rotulo = await colocarEn(1440, 900);
    const centro = rotulo('coordinacion');

    expect(rotulo('creativos').y).toBeLessThan(centro.y);
    expect(rotulo('salud').y).toBeGreaterThan(centro.y);
    expect(rotulo('hogar').x).toBeLessThan(centro.x);
    expect(rotulo('mascota').x).toBeGreaterThan(centro.x);
    expect(rotulo('cafeteria').x).toBeLessThan(rotulo('juegos').x);
    expect(rotulo('juegos').y).toBeLessThan(rotulo('mascota').y);
  });

  it.each([
    [1440, 900, 'completo', 'discreto'],
    [700, 900, 'corto', undefined],
  ])('en %i × %i elige el formato de cada uno', async (width, height, departamento, comun) => {
    const rotulo = await colocarEn(width, height);

    expect(rotulo('salud').formato).toBe(departamento);
    expect(rotulo('juegos').formato).toBe(comun);
  });

  it('en el móvil, con un departamento elegido, solo sale el suyo', async () => {
    const rotulo = await colocarEn(767, 900, { elegido: 'salud' });

    expect(rotulo('salud').formato).toBeDefined();
    for (const { id } of LUGARES_CON_ROTULO.filter((lugar) => lugar.id !== 'salud')) {
      expect(rotulo(id).formato).toBeUndefined();
    }
  });

  it('en ordenador salen todos, también con uno elegido', async () => {
    const rotulo = await colocarEn(1440, 900, { elegido: 'salud' });

    for (const { id } of LUGARES_CON_ROTULO) expect(rotulo(id).formato).toBeDefined();
  });

  it('en el móvil, en la vista general, no sale el que queda debajo de la barra', async () => {
    const sinBarra = await colocarEn(390, 844);
    const { x, y } = sinBarra('creativos');
    const conBarra = await colocarEn(390, 844, { barra: { ancho: x, alto: y } });

    expect(sinBarra('creativos').formato).toBe('corto');
    expect(conBarra('creativos').formato).toBeUndefined();
    expect(conBarra('salud').formato).toBe('corto');
  });

  it('en el mismo fotograma en que se mueve la cámara, se mueven y se ocultan', async () => {
    const contenedor = createRef<HTMLDivElement>();
    render(<Rotulos contenedor={contenedor} />);
    let lienzo: HTMLElement | undefined;
    function Espia() {
      lienzo = useThree(({ gl }) => gl.domElement);
      return null;
    }
    const { advanceFrames, unmount } = await create(
      <>
        <Camara {...CAMARA_SIN_TECLADO} />
        <ColocarRotulos contenedor={contenedor} {...SIN_BARRA} />
        <Espia />
      </>,
      { orthographic: true, width: 1440, height: 900 },
    );
    await advanceFrames(1, 0.01);
    const contarVisibles = () => contenedor.current?.querySelectorAll('[data-formato]').length;
    const todos = contarVisibles();

    for (let i = 0; i < 9; i++) {
      lienzo?.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, clientX: 720, clientY: 450 }));
    }
    await advanceFrames(1, 0.01);

    expect(todos).toBe(LUGARES_CON_ROTULO.length);
    expect(contarVisibles()).toBeLessThan(4);
    expect(contarVisibles()).toBeGreaterThan(0);
    await unmount();
  });

  it('si React los vuelve a pintar, siguen colocados', async () => {
    const contenedor = createRef<HTMLDivElement>();
    const { rerender } = render(<Rotulos contenedor={contenedor} />);
    const camara = { orthographic: true, width: 1440, height: 900 };
    const pintar = () => (
      <>
        <Camara {...CAMARA_SIN_TECLADO} />
        <ColocarRotulos contenedor={contenedor} {...SIN_BARRA} />
      </>
    );
    const escena = await create(pintar(), camara);
    await escena.advanceFrames(1, 0);
    const antes = contenedor.current?.outerHTML;

    rerender(<Rotulos contenedor={contenedor} />);
    await escena.update(pintar());

    expect(antes).toContain('translate(');
    expect(contenedor.current?.outerHTML).toBe(antes);
    await escena.unmount();
  });

  it('la escena funciona aunque los rótulos todavía no estén', async () => {
    const { advanceFrames, unmount } = await create(
      <ColocarRotulos contenedor={createRef()} {...SIN_BARRA} />,
    );

    await expect(advanceFrames(1, 0)).resolves.not.toThrow();
    await unmount();
  });
});
