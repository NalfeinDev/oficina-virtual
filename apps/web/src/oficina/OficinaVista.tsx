import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Canvas } from '@react-three/fiber';
import { useRef, useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { Camara } from './camara/Camara';
import type { ControlesDeLaOficina } from './camara/controles';
import { leerColoresDelTema } from './configuracion/colores';
import { Escena } from './escena/Escena';
import { ColocarRotulos } from './rotulos/ColocarRotulos';
import { Rotulos } from './rotulos/Rotulos';

const DESCRIPCION = `Oficina vista desde arriba, con nueve zonas: ${DEPARTAMENTOS.map(
  (id) => FICHAS_DE_DEPARTAMENTOS[id].nombre,
).join(', ')}.`;

export function OficinaVista() {
  const [colores] = useState(leerColoresDelTema);
  const rotulos = useRef<HTMLDivElement>(null);
  const controles = useRef<ControlesDeLaOficina>(null);

  return (
    <div className="relative isolate h-dvh overflow-hidden bg-fondo">
      <figure aria-label={DESCRIPCION} className="h-full">
        <Canvas
          orthographic
          flat
          shadows="percentage"
          frameloop="demand"
          className="cursor-grab active:cursor-grabbing"
        >
          <Camara controles={controles} />
          <Escena colores={colores} />
          <ColocarRotulos contenedor={rotulos} />
        </Canvas>
        <Rotulos contenedor={rotulos} />
      </figure>
      <button
        type="button"
        className="absolute bottom-4 left-4 min-h-11 cursor-pointer rounded-xl bg-white px-4 text-sm font-bold text-tinta shadow-md hover:bg-fondo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
        onClick={() => controles.current?.verTodo()}
      >
        Ver toda la oficina
      </button>
    </div>
  );
}
