import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { createRef, Profiler, type ProfilerOnRenderCallback } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { Escena } from '../escena/Escena';
import { Camara } from './Camara';
import { calcularZoomCompleto } from './encaje';
import type { MandoDeLaCamara } from './useCamaraOficina';

beforeEach(() => {
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function montarCamara() {
  const alPintar = vi.fn<ProfilerOnRenderCallback>();
  const mando = createRef<MandoDeLaCamara>();
  let leerEstado: (() => RootState) | undefined;
  function Espia() {
    leerEstado = useThree(({ get }) => get);
    return null;
  }
  const escena = await create(
    <Profiler id="escena" onRender={alPintar}>
      <Camara mando={mando} />
      <Escena colores={COLORES_DE_PRUEBA} />
      <Espia />
    </Profiler>,
    { orthographic: true, width: 1000, height: 1000 },
  );
  if (!leerEstado) throw new Error('La escena no se ha montado');
  return { ...escena, mando, leerEstado, alPintar };
}

it('la cámara de la escena se adapta a la ventana', async () => {
  const { leerEstado, advanceFrames, unmount } = await montarCamara();
  await act(async () => leerEstado().setSize(1440, 900));
  await advanceFrames(1, 0.01);

  expect(leerEstado().camera.zoom).toBeCloseTo(calcularZoomCompleto({ width: 1440, height: 900 }));
  await unmount();
});

it('mover la cámara no vuelve a renderizar nada en React', async () => {
  const { leerEstado, mando, alPintar, advanceFrames, unmount } = await montarCamara();
  const pintadosAlAbrir = alPintar.mock.calls.length;
  await advanceFrames(1, 0.01);
  const antes = leerEstado().camera.zoom;

  leerEstado().gl.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
  await advanceFrames(30, 1 / 60);
  expect(leerEstado().camera.zoom).toBeGreaterThan(antes);

  mando.current?.verTodo();
  await advanceFrames(200, 1 / 60);
  expect(leerEstado().camera.zoom).toBeCloseTo(antes);

  expect(pintadosAlAbrir).toBeGreaterThan(0);
  expect(alPintar).toHaveBeenCalledTimes(pintadosAlAbrir);
  await unmount();
});
