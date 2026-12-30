import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { Vector3 } from 'three';
import { expect, it } from 'vitest';

import { ALTO_DE_PLATAFORMA, ALTO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { type Caja, calcularCajaDePared, calcularCajaDePieza } from '../zonas/cajas';
import { COMPOSICIONES } from '../zonas/composiciones';
import { CamaraCompleta } from './CamaraCompleta';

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

it('se ve la oficina entera, con sus paredes, también al cambiar la ventana', async () => {
  let leerEstado: (() => RootState) | undefined;
  function Espia() {
    leerEstado = useThree(({ get }) => get);
    return null;
  }
  const { unmount } = await create(
    <>
      <CamaraCompleta />
      <Espia />
    </>,
    { orthographic: true, width: 1000, height: 1000 },
  );
  if (!leerEstado) throw new Error('La escena no se ha montado');
  const estado = leerEstado;

  for (const [ancho, alto] of VENTANAS) {
    await act(async () => estado().setSize(ancho, alto));
    const { camera } = estado();
    camera.updateMatrixWorld();
    for (const esquina of TODAS_LAS_ESQUINAS) {
      const { x, y } = esquina.clone().project(camera);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    }
  }
  await unmount();
});
