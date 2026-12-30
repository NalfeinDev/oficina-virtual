import { useThree } from '@react-three/fiber';
import { type RefObject, useLayoutEffect } from 'react';
import type { DirectionalLight } from 'three';

import { CENTRO_DEL_SUELO } from '../configuracion/medidas';

export function useSombrasFijas(luz: RefObject<DirectionalLight | null>): void {
  const leerEstado = useThree(({ get }) => get);

  useLayoutEffect(() => {
    const { gl, invalidate } = leerEstado();
    if (!luz.current) return;
    const { target } = luz.current;
    target.position.set(CENTRO_DEL_SUELO.x, 0, CENTRO_DEL_SUELO.z);
    target.updateMatrixWorld();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [luz, leerEstado]);
}
