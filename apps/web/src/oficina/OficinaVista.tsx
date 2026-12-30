import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Canvas } from '@react-three/fiber';
import { useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { CamaraCompleta } from './camara/CamaraCompleta';
import { leerColoresDeLaEscena } from './configuracion/colores';
import { Escena } from './escena/Escena';

const DESCRIPCION = `Oficina vista desde arriba, con nueve zonas: ${DEPARTAMENTOS.map(
  (id) => FICHAS_DE_DEPARTAMENTOS[id].nombre,
).join(', ')}.`;

export function OficinaVista() {
  const [colores] = useState(leerColoresDeLaEscena);

  return (
    <figure aria-label={DESCRIPCION} className="h-dvh bg-fondo">
      {/* "demand": solo pinta cuando algo cambia. "flat": sin alterar los colores del tema. */}
      <Canvas orthographic flat frameloop="demand">
        <CamaraCompleta />
        <Escena colores={colores} />
      </Canvas>
    </figure>
  );
}
