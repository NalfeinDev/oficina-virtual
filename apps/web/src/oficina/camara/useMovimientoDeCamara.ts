import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useState } from 'react';
import { type Camera, OrthographicCamera } from 'three';

import { crearNitidez } from './nitidez';
import { crearReloj } from './reloj';
import type { Teclado } from './teclado';
import { usePrefiereMenosMovimiento } from './usePrefiereMenosMovimiento';
import type { VistaDeLaOficina } from './vista';

const ANTES_QUE_LOS_ROTULOS = -1;

export function useMovimientoDeCamara(vista: VistaDeLaOficina, teclado: Teclado): void {
  const leerEstado = useThree(({ get }) => get);
  const pintor = useThree(({ gl }) => gl);
  const [medirSegundos] = useState(crearReloj);
  const [nitidez] = useState(() => crearNitidez(pintor, () => leerEstado().invalidate()));
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();

  useLayoutEffect(() => () => nitidez.cancelar(), [nitidez]);

  useFrame(({ camera, viewport, invalidate }) => {
    const segundos = medirSegundos();
    const hayTeclasPulsadas = teclado.avanzar(segundos);
    const sigueEnMarcha = moverCamara(vista, camera, segundos, !prefiereMenosMovimiento);
    if (sigueEnMarcha || hayTeclasPulsadas) {
      nitidez.alMoverse(viewport.dpr);
      invalidate();
    } else {
      nitidez.alPararse();
    }
  }, ANTES_QUE_LOS_ROTULOS);
}

function moverCamara(
  vista: VistaDeLaOficina,
  camara: Camera,
  segundos: number,
  conInercia: boolean,
): boolean {
  if (!(camara instanceof OrthographicCamera)) return false;
  const sigueEnMarcha = vista.avanzar(segundos, conInercia);
  vista.colocar(camara);
  return sigueEnMarcha;
}
