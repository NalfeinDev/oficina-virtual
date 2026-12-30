import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { type RootState, useThree } from '@react-three/fiber';
import { create } from '@react-three/test-renderer';
import { render } from '@testing-library/react';
import { createRef, Profiler, type ProfilerOnRenderCallback } from 'react';
import { Mesh, Vector3 } from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { Camara } from '../camara/Camara';
import { calcularCentroDeZona } from '../configuracion/plano';
import { Escena } from '../escena/Escena';
import { LUGARES_CON_ROTULO } from '../rotulos/lugares-con-rotulo';
import { Rotulos } from '../rotulos/Rotulos';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { ElegirZonas } from './ElegirZonas';

const VENTANA = { width: 1440, height: 900 };

beforeEach(() => {
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function montarOficina() {
  const alElegir = vi.fn<(departamento: Departamento | undefined) => void>();
  const alPintar = vi.fn<ProfilerOnRenderCallback>();
  const contenedor = createRef<HTMLDivElement>();
  render(<Rotulos contenedor={contenedor} />);
  let leerEstado: (() => RootState) | undefined;
  function Espia() {
    leerEstado = useThree(({ get }) => get);
    return null;
  }
  const viaje = {
    elegido: undefined,
    claveDelViaje: 'inicio',
    tapadoALaIzquierda: 0,
    alVerTodo: () => {},
  };
  const { scene, advanceFrames, unmount } = await create(
    <Profiler id="oficina" onRender={alPintar}>
      <Camara {...viaje} zonaConFoco={{ current: null }} />
      <Escena colores={COLORES_DE_PRUEBA} />
      <ElegirZonas contenedorDeRotulos={contenedor} alElegir={alElegir} />
      <Espia />
    </Profiler>,
    { orthographic: true, ...VENTANA },
  );
  await advanceFrames(1, 0);
  if (!leerEstado) throw new Error('La escena no se ha montado');
  const { camera, gl, scene: escena } = leerEstado();
  camera.updateMatrixWorld();
  escena.updateMatrixWorld();
  const lienzo = gl.domElement;
  lienzo.setPointerCapture = vi.fn<Element['setPointerCapture']>();

  function situar(x: number, y: number, z: number) {
    const punto = new Vector3(x, y, z).project(camera);
    return {
      clientX: ((punto.x + 1) / 2) * VENTANA.width,
      clientY: ((1 - punto.y) / 2) * VENTANA.height,
    };
  }
  function pasarPor(donde: { clientX: number; clientY: number }) {
    lienzo.dispatchEvent(new PointerEvent('pointermove', { ...donde, buttons: 0 }));
  }
  function hacerClic(donde: { clientX: number; clientY: number }) {
    lienzo.dispatchEvent(new PointerEvent('pointerdown', { ...donde, pointerId: 1, buttons: 1 }));
    lienzo.dispatchEvent(new PointerEvent('pointerup', { ...donde, pointerId: 1 }));
    lienzo.dispatchEvent(new MouseEvent('click', { ...donde, detail: 1 }));
  }
  const leerMaterial = (id: string) => {
    const { instance } = scene.findByProps({ name: id }).findByProps({ name: 'plataforma' });
    return instance instanceof Mesh ? instance.material : undefined;
  };
  return {
    alElegir,
    alPintar,
    contenedor,
    hacerClic,
    leerMaterial,
    lienzo,
    pasarPor,
    situar,
    unmount,
  };
}

it('se elige cada departamento, por su suelo, sus muebles o sus paredes', async () => {
  const { alElegir, hacerClic, situar, unmount } = await montarOficina();

  for (const id of DEPARTAMENTOS) {
    const { x, z } = calcularCentroDeZona(id);
    hacerClic(situar(x, 0.175, z));
    expect(alElegir).toHaveBeenLastCalledWith(id);
  }
  const { x, z } = calcularCentroDeZona('coordinacion');
  hacerClic(situar(x - 3.3, 1.9, z - 3.3));
  expect(alElegir).toHaveBeenLastCalledWith('coordinacion');
  await unmount();
});

it('las zonas comunes ni se eligen ni se señalan', async () => {
  const { alElegir, hacerClic, leerMaterial, lienzo, pasarPor, situar, unmount } =
    await montarOficina();

  for (const { id, centro } of ZONAS_COMUNES) {
    const antes = leerMaterial(id);
    const donde = situar(centro.x, 0.175, centro.z);
    pasarPor(donde);
    hacerClic(donde);

    expect(leerMaterial(id)).toBe(antes);
    expect(lienzo.style.cursor).toBe('');
  }
  expect(alElegir).not.toHaveBeenCalled();
  await unmount();
});

it('al pasar por encima solo cambia esa zona, sin repintar nada en React', async () => {
  const { alPintar, leerMaterial, lienzo, pasarPor, situar, unmount } = await montarOficina();
  const pintados = alPintar.mock.calls.length;
  const antes = DEPARTAMENTOS.map(leerMaterial);
  const { x, z } = calcularCentroDeZona('gastos');

  pasarPor(situar(x + 3, 0.175, z + 3));
  const cambiadas = DEPARTAMENTOS.filter((id, i) => leerMaterial(id) !== antes[i]);
  expect(cambiadas).toEqual(['gastos']);
  expect(lienzo.style.cursor).toBe('pointer');

  pasarPor({ clientX: 5, clientY: 5 });
  expect(DEPARTAMENTOS.map(leerMaterial)).toEqual(antes);
  expect(lienzo.style.cursor).toBe('');
  expect(alPintar).toHaveBeenCalledTimes(pintados);
  await unmount();
});

it('el rótulo elige su departamento, esté donde esté, y oculto no cuenta', async () => {
  const { alElegir, contenedor, hacerClic, unmount } = await montarOficina();
  const indice = LUGARES_CON_ROTULO.findIndex(({ id }) => id === 'correo');
  const rotulo = contenedor.current?.children[indice];
  if (!(rotulo instanceof HTMLElement)) throw new Error('Falta el rótulo');
  rotulo.getBoundingClientRect = () => new DOMRect(0, 0, 100, 40);

  hacerClic({ clientX: 50, clientY: 20 });
  expect(alElegir).not.toHaveBeenCalled();

  rotulo.dataset['formato'] = 'completo';
  hacerClic({ clientX: 50, clientY: 20 });
  expect(alElegir).toHaveBeenCalledExactlyOnceWith('correo');
  await unmount();
});
