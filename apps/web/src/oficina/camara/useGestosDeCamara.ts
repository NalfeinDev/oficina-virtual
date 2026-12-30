import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';

import { escucharGestos } from './gestos';
import type { VistaDeLaOficina } from './vista';

export function useGestosDeCamara(vista: VistaDeLaOficina): void {
  const leerEstado = useThree(({ get }) => get);
  const elemento = useThree(({ gl }) => gl.domElement);

  useLayoutEffect(() => {
    const leerRecuadro = () => leerEstado().size;
    const pedirFotograma = () => leerEstado().invalidate();
    return escucharGestos({ elemento, leerRecuadro }, vista, pedirFotograma);
  }, [vista, elemento, leerEstado]);
}
