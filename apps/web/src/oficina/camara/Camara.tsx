import { CameraControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { type RefObject, useLayoutEffect } from 'react';

import { usePrefiereMenosMovimiento } from '../../compartido/movimiento/usePrefiereMenosMovimiento';
import { ControlesDeLaOficina } from './controles';

const SUAVIDAD_AL_VOLAR = 0.3;
const SUAVIDAD_AL_ARRASTRAR = 0.12;

export function Camara({ controles }: { controles: RefObject<ControlesDeLaOficina | null> }) {
  const tamanio = useThree(({ size }) => size);
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();

  useLayoutEffect(() => {
    controles.current?.adaptarALaVentana(tamanio);
  }, [controles, tamanio]);

  return (
    <CameraControls
      ref={controles}
      impl={ControlesDeLaOficina}
      smoothTime={prefiereMenosMovimiento ? 0 : SUAVIDAD_AL_VOLAR}
      draggingSmoothTime={prefiereMenosMovimiento ? 0 : SUAVIDAD_AL_ARRASTRAR}
    />
  );
}
