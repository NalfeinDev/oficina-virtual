import { BoxGeometry } from 'three';

import type { Caja } from '../zonas/cajas';
import { pedirMaterialCompartido } from './materiales';

const CUBO_DE_UN_METRO_APOYADO = new BoxGeometry().translate(0, 0.5, 0);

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
      geometry={CUBO_DE_UN_METRO_APOYADO}
      material={pedirMaterialCompartido(color, esCristal)}
      position={[...caja.centroDeLaBase]}
      scale={[...caja.medidas]}
      castShadow={!esCristal}
      receiveShadow={!esCristal}
    />
  );
}
