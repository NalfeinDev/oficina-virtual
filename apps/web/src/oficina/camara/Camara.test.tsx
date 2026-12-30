import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { Profiler, type ProfilerOnRenderCallback } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { Escena } from '../escena/Escena';
import { Camara } from './Camara';
import { calcularZoomCompleto } from './encaje';

beforeEach(() => {
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function montarCamara() {
  const alVerTodo = vi.fn<() => void>();
  const alPintar = vi.fn<ProfilerOnRenderCallback>();
  const zonaConFoco = { current: document.createElement('div') };
  let leerEstado: (() => RootState) | undefined;
  function Espia() {
    leerEstado = useThree(({ get }) => get);
    return null;
  }
  const pintar = (elegido?: Departamento, claveDelViaje = 'inicio') => (
    <Profiler id="escena" onRender={alPintar}>
      <Camara {...{ elegido, claveDelViaje, tapadoALaIzquierda: 0, zonaConFoco, alVerTodo }} />
      <Escena colores={COLORES_DE_PRUEBA} />
      <Espia />
    </Profiler>
  );
  const escena = await create(pintar(), { orthographic: true, width: 1000, height: 1000 });
  const irA = (elegido: Departamento | undefined, clave: string) =>
    escena.update(pintar(elegido, clave));
  if (!leerEstado) throw new Error('La escena no se ha montado');
  return { ...escena, irA, alVerTodo, zonaConFoco, leerEstado, alPintar };
}

it('la cámara de la escena se adapta a la ventana', async () => {
  const { leerEstado, advanceFrames, unmount } = await montarCamara();
  await act(async () => leerEstado().setSize(1440, 900));
  await advanceFrames(1, 0.01);

  expect(leerEstado().camera.zoom).toBeCloseTo(calcularZoomCompleto({ width: 1440, height: 900 }));
  await unmount();
});

it('mover la cámara no renderiza nada en React ni pide recalcular las sombras', async () => {
  const { leerEstado, alPintar, advanceFrames, unmount } = await montarCamara();
  const pintadosAlAbrir = alPintar.mock.calls.length;
  await advanceFrames(1, 0.01);
  const antes = leerEstado().camera.zoom;
  const { shadowMap } = leerEstado().gl;
  shadowMap.needsUpdate = false;

  leerEstado().gl.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
  await advanceFrames(30, 1 / 60);
  expect(leerEstado().camera.zoom).toBeGreaterThan(antes);
  expect(shadowMap).toMatchObject({ autoUpdate: false, needsUpdate: false });

  expect(pintadosAlAbrir).toBeGreaterThan(0);
  expect(alPintar).toHaveBeenCalledTimes(pintadosAlAbrir);
  await unmount();
});

it('con una tecla pulsada se mueve sin parar, y al soltarla se para', async () => {
  const { leerEstado, zonaConFoco, alPintar, advanceFrames, unmount } = await montarCamara();
  const pintadosAlAbrir = alPintar.mock.calls.length;
  await advanceFrames(1, 0.01);
  const zooms = [leerEstado().camera.zoom];
  const tecla = { key: '+', code: 'NumpadAdd' };

  zonaConFoco.current.dispatchEvent(new KeyboardEvent('keydown', tecla));
  for (let i = 0; i < 4; i++) {
    await advanceFrames(5, 1 / 60);
    zooms.push(leerEstado().camera.zoom);
  }
  zonaConFoco.current.dispatchEvent(new KeyboardEvent('keyup', tecla));
  await advanceFrames(200, 1 / 60);
  const parada = leerEstado().camera.zoom;
  await advanceFrames(5, 1 / 60);

  expect(zooms).toEqual(zooms.toSorted((uno, otro) => uno - otro));
  expect(new Set(zooms).size).toBe(5);
  expect(leerEstado().camera.zoom).toBe(parada);
  expect(alPintar).toHaveBeenCalledTimes(pintadosAlAbrir);
  await unmount();
});

it('va a la zona elegida, y al quitar la selección vuelve a la oficina completa', async () => {
  const { leerEstado, irA, advanceFrames, unmount } = await montarCamara();
  await advanceFrames(1, 0.01);
  leerEstado().camera.updateMatrixWorld();
  const completa = leerEstado().camera.matrixWorld.toArray();
  const zoomCompleto = leerEstado().camera.zoom;

  await irA('salud', 'a-salud');
  await advanceFrames(200, 1 / 60);
  expect(leerEstado().camera.zoom).toBeGreaterThan(zoomCompleto * 1.5);

  await irA(undefined, 'a-la-oficina');
  await advanceFrames(200, 1 / 60);
  expect(leerEstado().camera.zoom).toBeCloseTo(zoomCompleto);
  leerEstado().camera.updateMatrixWorld();
  for (const [i, valor] of leerEstado().camera.matrixWorld.toArray().entries()) {
    expect(valor).toBeCloseTo(completa[i] ?? NaN, 2);
  }
  await unmount();
});

it('elegir otra vez la misma zona vuelve a ella', async () => {
  const { leerEstado, irA, advanceFrames, unmount } = await montarCamara();
  await irA('salud', 'primera');
  await advanceFrames(200, 1 / 60);
  const enLaZona = leerEstado().camera.zoom;
  leerEstado().gl.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));
  await advanceFrames(200, 1 / 60);
  expect(leerEstado().camera.zoom).toBeLessThan(enLaZona);

  await irA('salud', 'segunda');
  await advanceFrames(200, 1 / 60);

  expect(leerEstado().camera.zoom).toBeCloseTo(enLaZona);
  await unmount();
});

it('Inicio pide ver toda la oficina', async () => {
  const { zonaConFoco, alVerTodo, unmount } = await montarCamara();
  zonaConFoco.current.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));

  expect(alVerTodo).toHaveBeenCalledOnce();
  await unmount();
});

it('un momento después de pararse pide otro fotograma, ya con toda la nitidez', async () => {
  const { leerEstado, advanceFrames, unmount } = await montarCamara();
  vi.useFakeTimers();
  await advanceFrames(200, 1 / 60);
  const { gl } = leerEstado();
  const pedirFotograma = vi.spyOn(leerEstado(), 'invalidate');
  expect(gl.getPixelRatio()).toBe(1);

  vi.advanceTimersByTime(300);
  vi.useRealTimers();

  expect(gl.getPixelRatio()).toBe(2);
  expect(pedirFotograma).toHaveBeenCalledOnce();
  await unmount();
});
