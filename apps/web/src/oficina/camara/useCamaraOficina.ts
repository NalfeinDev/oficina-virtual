import { useThree } from '@react-three/fiber';
import { type RefObject, useImperativeHandle, useLayoutEffect, useState } from 'react';

import { useGestosDeCamara } from './useGestosDeCamara';
import { useMovimientoDeCamara } from './useMovimientoDeCamara';
import { VistaDeLaOficina } from './vista';

export interface MandoDeLaCamara {
  verTodo: () => void;
}

export function useCamaraOficina(mando: RefObject<MandoDeLaCamara | null>): void {
  const [vista] = useState(() => new VistaDeLaOficina());
  const leerEstado = useThree(({ get }) => get);
  const tamanio = useThree(({ size }) => size);

  useLayoutEffect(() => {
    vista.adaptarALaVentana(tamanio);
    leerEstado().invalidate();
  }, [vista, tamanio, leerEstado]);

  useImperativeHandle(mando, () => ({
    verTodo: () => {
      vista.verTodo();
      leerEstado().invalidate();
    },
  }));

  useGestosDeCamara(vista);
  useMovimientoDeCamara(vista);
}
