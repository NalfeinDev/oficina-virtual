import { useThree } from '@react-three/fiber';
import { useEffect, useState } from 'react';

const ESPERA_A_QUE_VUELVA_EN_MS = 3000;

export function useContextoPerdido(): void {
  const leerEstado = useThree(({ get }) => get);
  const [noHaVuelto, setNoHaVuelto] = useState(false);
  if (noHaVuelto) throw new Error('El contexto de WebGL se ha perdido y no ha vuelto');

  useEffect(() => {
    const { gl, invalidate } = leerEstado();
    const lienzo = gl.domElement;
    let espera: ReturnType<typeof setTimeout> | undefined;

    function esperarAQueVuelva() {
      clearTimeout(espera);
      espera = setTimeout(() => setNoHaVuelto(true), ESPERA_A_QUE_VUELVA_EN_MS);
    }

    function repintar() {
      clearTimeout(espera);
      gl.shadowMap.needsUpdate = true;
      invalidate();
    }

    lienzo.addEventListener('webglcontextlost', esperarAQueVuelva);
    lienzo.addEventListener('webglcontextrestored', repintar);
    return () => {
      clearTimeout(espera);
      lienzo.removeEventListener('webglcontextlost', esperarAQueVuelva);
      lienzo.removeEventListener('webglcontextrestored', repintar);
    };
  }, [leerEstado]);
}
