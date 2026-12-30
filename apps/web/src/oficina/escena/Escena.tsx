import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import type { ColoresDeLaEscena } from '../configuracion/colores';
import { Zona } from '../zonas/Zona';
import { Suelo } from './Suelo';

/** Entre las dos, la cara de arriba se ve casi con el color exacto del tema. */
const LUZ_AMBIENTE = 1.7;
const LUZ_DIRECTA = 1.8;

export function Escena({ colores }: { colores: ColoresDeLaEscena }) {
  return (
    <>
      <ambientLight intensity={LUZ_AMBIENTE} />
      <directionalLight intensity={LUZ_DIRECTA} position={[4, 12, 8]} />
      <Suelo color={colores.madera} />
      {DEPARTAMENTOS.map((id) => (
        <Zona key={id} departamento={id} colores={colores} />
      ))}
    </>
  );
}
