import { ALTO_DEL_SUELO, LADO_DEL_SUELO } from '../configuracion/medidas';
import { crearGeometriaDeLosa } from './losa';

const GEOMETRIA = crearGeometriaDeLosa(LADO_DEL_SUELO, ALTO_DEL_SUELO);

export function Suelo({ color }: { color: string }) {
  return (
    <mesh name="suelo" geometry={GEOMETRIA}>
      <meshLambertMaterial color={color} />
    </mesh>
  );
}
