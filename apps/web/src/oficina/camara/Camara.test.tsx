import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { Vector3 } from 'three';
import { createRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { ALTO_DE_PLATAFORMA, ALTO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { type Caja, calcularCajaDePared, calcularCajaDePieza } from '../zonas/cajas';
import { COMPOSICIONES } from '../zonas/composiciones';
import { Camara } from './Camara';
import type { ControlesDeLaOficina } from './controles';
import { GIRO_DE_FRENTE, GIRO_MAXIMO } from './limites';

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
  const controles = createRef<ControlesDeLaOficina>();
  let leerEstado: (() => RootState) | undefined;
  function Espia() {
    leerEstado = useThree(({ get }) => get);
    return null;
  }
  const escena = await create(
    <>
      <Camara controles={controles} />
      <Espia />
    </>,
    { orthographic: true, width: 1000, height: 1000 },
  );
  if (!leerEstado || !controles.current) throw new Error('La escena no se ha montado');
  return { ...escena, controles: controles.current, leerEstado };
}

it('se ve la oficina entera, girada o no, también al cambiar la ventana', async () => {
  const { controles, leerEstado, unmount } = await montarCamara();

  for (const [ancho, alto] of VENTANAS) {
    await act(async () => leerEstado().setSize(ancho, alto));
    const { camera } = leerEstado();
    for (const giro of GIROS) {
      await controles.rotateAzimuthTo(GIRO_DE_FRENTE + giro);
      controles.update(0.01);
      camera.updateMatrixWorld();
      for (const esquina of TODAS_LAS_ESQUINAS) {
        const { x, y } = esquina.clone().project(camera);
        expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
      }
    }
  }
  await unmount();
});

it('desde la esquina más lejana y de cerca, ningún mueble llega a la cámara', async () => {
  const { controles, leerEstado, unmount } = await montarCamara();
  await controles.zoomTo(controles.maxZoom);
  controles.update(0.01);
  await controles.moveTo(SUELO.fondo.x, 0, SUELO.fondo.z);
  controles.update(0.01);
  const { camera } = leerEstado();
  camera.updateMatrixWorld();

  for (const esquina of TODAS_LAS_ESQUINAS) {
    const { z } = esquina.clone().project(camera);
    expect(Math.abs(z)).toBeLessThan(1);
  }
  await unmount();
});

it('con movimiento reducido no hay inercia', async () => {
  simularPreferenciaDeMovimiento(true);
  const { controles, unmount } = await montarCamara();

  expect(controles).toMatchObject({ smoothTime: 0, draggingSmoothTime: 0 });
  await unmount();
});
