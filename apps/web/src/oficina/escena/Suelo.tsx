import { ALTO_DEL_SUELO, FONDO_DEL_SUELO, FRENTE_DEL_SUELO } from '../configuracion/medidas';
import { crearGeometriaDeLosa } from './losa';
import { pedirMaterialCompartido } from './materiales';

const GEOMETRIA = crearGeometriaDeLosa(FRENTE_DEL_SUELO - FONDO_DEL_SUELO, ALTO_DEL_SUELO);
const CENTRO = (FRENTE_DEL_SUELO + FONDO_DEL_SUELO) / 2;

export function Suelo({ color }: { color: string }) {
  return (
    <mesh
      name="suelo"
      geometry={GEOMETRIA}
      material={pedirMaterialCompartido(color)}
      position={[CENTRO, 0, CENTRO]}
    />
  );
}
