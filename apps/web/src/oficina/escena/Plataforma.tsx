import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { crearGeometriaDeLosa } from './losa';

/** La misma para las nueve. */
const GEOMETRIA = crearGeometriaDeLosa(LADO_DE_ZONA, ALTO_DE_PLATAFORMA);

interface PropiedadesPlataforma {
  departamento: Departamento;
  color: string;
}

export function Plataforma({ departamento, color }: PropiedadesPlataforma) {
  const { x, z } = calcularCentroDeZona(departamento);

  return (
    <mesh name={departamento} geometry={GEOMETRIA} position={[x, ALTO_DE_PLATAFORMA, z]}>
      <meshLambertMaterial color={color} />
    </mesh>
  );
}
