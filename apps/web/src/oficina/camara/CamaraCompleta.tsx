import { useThree } from '@react-three/fiber';
import { useLayoutEffect } from 'react';

import { ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA, calcularZoomCompleto } from './encaje';

const DISTANCIA = 60;
const DISTANCIA_EN_PLANTA = (DISTANCIA * Math.cos(ELEVACION_DE_LA_CAMARA)) / Math.SQRT2;
const ALTURA = ALTURA_DE_LA_MIRADA + DISTANCIA * Math.sin(ELEVACION_DE_LA_CAMARA);

/** Mira la oficina desde la esquina y la encaja entera en el lienzo. */
export function CamaraCompleta() {
  const leerEstado = useThree(({ get }) => get);
  const tamanio = useThree(({ size }) => size);

  useLayoutEffect(() => {
    const { camera, invalidate } = leerEstado();
    camera.position.set(DISTANCIA_EN_PLANTA, ALTURA, DISTANCIA_EN_PLANTA);
    camera.lookAt(0, ALTURA_DE_LA_MIRADA, 0);
    camera.zoom = calcularZoomCompleto(tamanio);
    camera.updateProjectionMatrix();
    invalidate();
  }, [leerEstado, tamanio]);

  return null;
}
