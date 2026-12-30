import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { crearGeometriaDeMarco } from './losa';
import { pedirMaterialCompartido } from './materiales';

const GROSOR = 0.16;
const LO_QUE_SOBRESALE = 0.03;

const GEOMETRIA = crearGeometriaDeMarco(
  { ancho: LADO_DE_ZONA, fondo: LADO_DE_ZONA, alto: ALTO_DE_PLATAFORMA + LO_QUE_SOBRESALE },
  GROSOR,
);

interface PropiedadesMarcoDeZona {
  departamento: Departamento;
  color: string;
}

export function MarcoDeZona({ departamento, color }: PropiedadesMarcoDeZona) {
  const { x, z } = calcularCentroDeZona(departamento);

  return (
    <mesh
      name="marco"
      geometry={GEOMETRIA}
      material={pedirMaterialCompartido(color)}
      position={[x, ALTO_DE_PLATAFORMA + LO_QUE_SOBRESALE, z]}
    />
  );
}
