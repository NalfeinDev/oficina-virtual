import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useThree } from '@react-three/fiber';
import { type RefObject, useEffect } from 'react';

import type { PuntoDePantalla } from '../camara/suelo';
import { buscarRotulo, buscarZonaEnLaEscena } from './buscar-zona';
import { escucharZonas } from './escuchar-zonas';
import { crearSenialDeZona } from './senial-de-zona';

export interface OpcionesDeEleccion {
  contenedorDeRotulos: RefObject<HTMLElement | null>;
  alElegir: (departamento: Departamento | undefined) => void;
}

export function useEleccionDeZonas({ contenedorDeRotulos, alElegir }: OpcionesDeEleccion): void {
  const leerEstado = useThree(({ get }) => get);

  useEffect(() => {
    const { gl, scene: escena } = leerEstado();
    const lienzo = gl.domElement;
    const pedirFotograma = () => leerEstado().invalidate();
    const senialar = crearSenialDeZona({ escena, lienzo, pedirFotograma });

    function buscarZona(punto: PuntoDePantalla) {
      const { camera: camara, size: recuadro } = leerEstado();
      const rotulos = contenedorDeRotulos.current;
      return (
        (rotulos && buscarRotulo(rotulos, punto)) ??
        buscarZonaEnLaEscena({ escena, camara, recuadro }, punto)
      );
    }

    const dejarDeEscuchar = escucharZonas(lienzo, { buscarZona, senialar, elegir: alElegir });
    return () => {
      dejarDeEscuchar();
      senialar(undefined);
    };
  }, [leerEstado, contenedorDeRotulos, alElegir]);
}
