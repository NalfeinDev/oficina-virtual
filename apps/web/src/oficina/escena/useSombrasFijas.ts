import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';

export function useSombrasFijas(): void {
  const leerEstado = useThree(({ get }) => get);

  useLayoutEffect(() => {
    const { gl, invalidate } = leerEstado();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [leerEstado]);
}
