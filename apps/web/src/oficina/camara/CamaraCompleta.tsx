import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';

import { CENTRO_DEL_SUELO, ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA, calcularZoomCompleto } from './encaje';

const DISTANCIA = 60;
const DISTANCIA_EN_PLANTA = (DISTANCIA * Math.cos(ELEVACION_DE_LA_CAMARA)) / Math.SQRT2;
const ALTURA = ALTURA_DE_LA_MIRADA + DISTANCIA * Math.sin(ELEVACION_DE_LA_CAMARA);

export function CamaraCompleta() {
  const leerEstado = useThree(({ get }) => get);
  const tamanio = useThree(({ size }) => size);

  useLayoutEffect(() => {
    const { camera, invalidate } = leerEstado();
    const { x, z } = CENTRO_DEL_SUELO;
    camera.position.set(x + DISTANCIA_EN_PLANTA, ALTURA, z + DISTANCIA_EN_PLANTA);
    camera.lookAt(x, ALTURA_DE_LA_MIRADA, z);
    camera.zoom = calcularZoomCompleto(tamanio);
    camera.updateProjectionMatrix();
    invalidate();
  }, [leerEstado, tamanio]);

  return null;
}
