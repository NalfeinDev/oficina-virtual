import { ALTO_DEL_SUELO, CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { crearGeometriaDeLosa } from './losa';
import { pedirMaterialCompartido } from './materiales';

const GEOMETRIA = crearGeometriaDeLosa({
  ancho: SUELO.frente.x - SUELO.fondo.x,
  fondo: SUELO.frente.z - SUELO.fondo.z,
  alto: ALTO_DEL_SUELO,
});

export function Suelo({ color }: { color: string }) {
  return (
    <mesh
      name="suelo"
      geometry={GEOMETRIA}
      material={pedirMaterialCompartido(color)}
      position={[CENTRO_DEL_SUELO.x, 0, CENTRO_DEL_SUELO.z]}
      receiveShadow
    />
  );
}
