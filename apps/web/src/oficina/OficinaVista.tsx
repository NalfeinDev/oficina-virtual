import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Canvas } from '@react-three/fiber';
import { useRef, useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { CamaraCompleta } from './camara/CamaraCompleta';
import { leerColoresDeLaEscena } from './configuracion/colores';
import { Escena } from './escena/Escena';
import { ColocarRotulos } from './rotulos/ColocarRotulos';
import { Rotulos } from './rotulos/Rotulos';

const DESCRIPCION = `Oficina vista desde arriba, con nueve zonas: ${DEPARTAMENTOS.map(
  (id) => FICHAS_DE_DEPARTAMENTOS[id].nombre,
).join(', ')}.`;

export function OficinaVista() {
  const [colores] = useState(leerColoresDeLaEscena);
  const rotulos = useRef<HTMLDivElement>(null);

  return (
    <figure aria-label={DESCRIPCION} className="relative isolate h-dvh bg-fondo">
      {/* "isolate": los rótulos nunca quedan por encima de lo que se abra sobre la oficina. */}
      {/* "demand": solo pinta cuando algo cambia. "flat": sin alterar los colores del tema. */}
      <Canvas orthographic flat frameloop="demand">
        <CamaraCompleta />
        <Escena colores={colores} />
        <ColocarRotulos contenedor={rotulos} />
      </Canvas>
      <Rotulos contenedor={rotulos} />
    </figure>
  );
}
