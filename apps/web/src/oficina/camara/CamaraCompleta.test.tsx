import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { Vector3 } from 'three';
import { expect, it } from 'vitest';

import { LADO_DEL_SUELO } from '../configuracion/medidas';
import { CamaraCompleta } from './CamaraCompleta';

const BORDE = LADO_DEL_SUELO / 2;
const ESQUINAS = [
  [-BORDE, -BORDE],
  [BORDE, -BORDE],
  [-BORDE, BORDE],
  [BORDE, BORDE],
] as const;

/** En pantalla, de -1 a 1 en los dos ejes: fuera de ahí no se ve. */
function proyectarEsquinas({ camera }: RootState) {
  camera.updateMatrixWorld();
  return ESQUINAS.map(([x, z]) => new Vector3(x, 0, z).project(camera));
}

it('se ven las cuatro esquinas, también al cambiar el tamaño de la ventana', async () => {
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
    { orthographic: true, width: 1600, height: 900 },
  );
  if (!leerEstado) throw new Error('La escena no se ha montado');
  const estado = leerEstado;

  for (const [ancho, alto] of [
    [1600, 900],
    [600, 900],
  ] as const) {
    await act(async () => estado().setSize(ancho, alto));
    for (const { x, y } of proyectarEsquinas(estado())) {
      expect(Math.abs(x)).toBeLessThan(1);
      expect(Math.abs(y)).toBeLessThan(1);
    }
  }
  await unmount();
});
