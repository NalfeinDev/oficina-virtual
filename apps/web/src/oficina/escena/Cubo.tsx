import { BoxGeometry } from 'three';

import type { Caja } from '../zonas/cajas';
import { pedirMaterial } from './materiales';

/** Un cubo de 1 m apoyado en `y = 0`: el tamaño lo pone la escala. */
const GEOMETRIA = new BoxGeometry().translate(0, 0.5, 0);

interface PropiedadesCubo {
  nombre: string;
  caja: Caja;
  color: string;
  esCristal?: boolean;
}

export function Cubo({ nombre, caja, color, esCristal = false }: PropiedadesCubo) {
  return (
    <mesh
      name={nombre}
      geometry={GEOMETRIA}
      material={pedirMaterial(color, esCristal)}
      position={[...caja.centro]}
      scale={[...caja.medidas]}
    />
  );
}
