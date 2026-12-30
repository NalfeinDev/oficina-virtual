import { useThree } from '@react-three/fiber';
import { type RefObject, useLayoutEffect, useState } from 'react';

import { escucharTeclado } from './escuchar-teclado';
import { crearTeclado, type Teclado } from './teclado';
import type { VistaDeLaOficina } from './vista';

export function useTecladoDeCamara(
  vista: VistaDeLaOficina,
  zonaConFoco: RefObject<HTMLElement | null>,
  alVerTodo: () => void,
): Teclado {
  const leerEstado = useThree(({ get }) => get);
  const [teclado] = useState(() => crearTeclado(vista));

  useLayoutEffect(() => {
    if (!zonaConFoco.current) return undefined;
    return escucharTeclado(zonaConFoco.current, teclado, {
      verTodo: alVerTodo,
      pedirFotograma: () => leerEstado().invalidate(),
    });
  }, [teclado, zonaConFoco, alVerTodo, leerEstado]);

  return teclado;
}
