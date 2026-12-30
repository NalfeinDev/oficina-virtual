import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Canvas } from '@react-three/fiber';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { AyudaDeTeclas, ID_DE_LA_AYUDA } from './camara/AyudaDeTeclas';
import { Camara } from './camara/Camara';
import { Escena } from './escena/Escena';
import { MedidorOpcional } from './medidor/MedidorOpcional';
import { ColocarRotulos } from './rotulos/ColocarRotulos';
import { Rotulos } from './rotulos/Rotulos';
import { useOficinaVista } from './useOficinaVista';

const DESCRIPCION = `Oficina vista desde arriba, con nueve zonas: ${DEPARTAMENTOS.map(
  (id) => FICHAS_DE_DEPARTAMENTOS[id].nombre,
).join(', ')}.`;

const PIXELES_POR_PUNTO: [minimo: number, maximo: number] = [1, 2];

export function OficinaVista() {
  const { colores, contenedorDeRotulos, mandoDeLaCamara, zonaConFoco, verTodaLaOficina } =
    useOficinaVista();

  return (
    <div className="relative isolate h-dvh overflow-hidden bg-fondo">
      <figure aria-label={DESCRIPCION} className="h-full">
        <div
          ref={zonaConFoco}
          role="application"
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- recibe las teclas de la cámara
          tabIndex={0}
          aria-label="Cámara de la oficina"
          aria-describedby={ID_DE_LA_AYUDA}
          className="relative h-full outline-none after:pointer-events-none after:absolute after:inset-1 after:rounded-xl after:outline-tinta focus-visible:after:outline-3"
        >
          <Canvas
            orthographic
            flat
            dpr={PIXELES_POR_PUNTO}
            shadows="percentage"
            frameloop="demand"
            className="cursor-grab touch-none active:cursor-grabbing"
          >
            <Camara mando={mandoDeLaCamara} zonaConFoco={zonaConFoco} />
            <Escena colores={colores} />
            <ColocarRotulos contenedor={contenedorDeRotulos} />
          </Canvas>
        </div>
        <Rotulos contenedor={contenedorDeRotulos} />
      </figure>
      <div className="absolute bottom-4 left-4 flex gap-2">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-xl bg-white px-4 text-sm font-bold text-tinta shadow-md hover:bg-fondo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          onClick={verTodaLaOficina}
        >
          Ver toda la oficina
        </button>
        <AyudaDeTeclas />
      </div>
      <MedidorOpcional />
    </div>
  );
}
