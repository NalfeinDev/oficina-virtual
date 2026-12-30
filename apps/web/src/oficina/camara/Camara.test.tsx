import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { OrthographicCamera, Vector3 } from 'three';
import { createRef, Profiler, type ProfilerOnRenderCallback } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { ALTO_DE_PLATAFORMA, ALTO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { Escena } from '../escena/Escena';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { type Caja, calcularCajaDePared, calcularCajaDePieza } from '../zonas/cajas';
import { COMPOSICIONES } from '../zonas/composiciones';
import { Camara, type MandoDeLaCamara } from './Camara';
import { calcularZoomCompleto } from './encaje';
import { GIRO_MAXIMO } from './limites';
import { VistaDeLaOficina } from './vista';

const VENTANAS = [
  [1600, 900],
  [1440, 900],
  [600, 900],
  [1800, 500],
] as const;

function listarEsquinas({
  centroDeLaBase: [x, y, z],
  medidas: [ancho, alto, fondo],
}: Caja): Vector3[] {
  return [-0.5, 0.5].flatMap((i) =>
    [-0.5, 0.5].flatMap((k) =>
      [0, 1].map((j) => new Vector3(x + i * ancho, y + j * alto, z + k * fondo)),
    ),
  );
}

const ESQUINAS_DEL_SUELO = [SUELO.fondo.x, SUELO.frente.x].flatMap((x) =>
  [SUELO.fondo.z, SUELO.frente.z].map((z) => new Vector3(x, -ALTO_DEL_SUELO, z)),
);

const ESQUINAS_DE_MUEBLES_Y_PAREDES = DEPARTAMENTOS.flatMap((id) => {
  const { x, z } = calcularCentroDeZona(id);
  const { piezas, paredes } = COMPOSICIONES[id];
  return [...piezas.map(calcularCajaDePieza), ...paredes.map(calcularCajaDePared)]
    .flatMap(listarEsquinas)
    .map((esquina) => esquina.add(new Vector3(x, ALTO_DE_PLATAFORMA, z)));
});

const ESQUINAS_DE_ZONAS_COMUNES = ZONAS_COMUNES.flatMap(({ centro, piezas }) =>
  piezas
    .map(calcularCajaDePieza)
    .flatMap(listarEsquinas)
    .map((esquina) => esquina.add(new Vector3(centro.x, ALTO_DE_PLATAFORMA, centro.z))),
);

const TODAS_LAS_ESQUINAS = [
  ...ESQUINAS_DEL_SUELO,
  ...ESQUINAS_DE_MUEBLES_Y_PAREDES,
  ...ESQUINAS_DE_ZONAS_COMUNES,
];

const GIROS = [-GIRO_MAXIMO, 0, GIRO_MAXIMO];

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

function crearCamaraDe(vista: VistaDeLaOficina, width: number, height: number) {
  const camara = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 1000);
  vista.adaptarALaVentana({ width, height });
  vista.avanzar(0, false);
  vista.colocar(camara);
  camara.updateMatrixWorld();
  return camara;
}

it.each(VENTANAS)('en %i × %i se ve la oficina entera, girada o no', (ancho, alto) => {
  for (const giro of GIROS) {
    const vista = new VistaDeLaOficina();
    vista.girar(giro);
    const camara = crearCamaraDe(vista, ancho, alto);
    for (const esquina of TODAS_LAS_ESQUINAS) {
      const { x, y } = esquina.clone().project(camara);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    }
  }
});

it('desde la esquina más lejana y de cerca, ningún mueble llega a la cámara', () => {
  const vista = new VistaDeLaOficina();
  crearCamaraDe(vista, 1440, 900);
  vista.acercar(9, { x: 0, y: 0 });
  vista.avanzar(0, false);
  vista.desplazar(0, 9000);
  const camara = crearCamaraDe(vista, 1440, 900);

  for (const esquina of TODAS_LAS_ESQUINAS) {
    expect(Math.abs(esquina.clone().project(camara).z)).toBeLessThan(1);
  }
});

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
