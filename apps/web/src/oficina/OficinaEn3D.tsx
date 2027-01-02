import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Canvas } from '@react-three/fiber';
import { cn } from 'cn';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { Button } from '../compartido/interfaz/button';
import { AyudaDeTeclas, ID_DE_LA_AYUDA } from './camara/AyudaDeTeclas';
import { Camara } from './camara/Camara';
import { Escena } from './escena/Escena';
import { VigilarContexto } from './escena/VigilarContexto';
import { ColocarRotulos } from './rotulos/ColocarRotulos';
import type { Barra } from './rotulos/posicion-de-rotulo';
import { Rotulos } from './rotulos/Rotulos';
import { ElegirZonas } from './seleccion/ElegirZonas';
import { useOficinaEn3D } from './useOficinaEn3D';

const DESCRIPCION = `Oficina vista desde arriba, con nueve zonas: ${DEPARTAMENTOS.map(
  (id) => FICHAS_DE_DEPARTAMENTOS[id].nombre,
).join(', ')}.`;

const PIXELES_POR_PUNTO: [minimo: number, maximo: number] = [1, 2];

interface PropiedadesOficinaEn3D {
  elegido: Departamento | undefined;
  claveDelViaje: string;
  barra: Barra;
  tapadoALaIzquierda: number;
  estaLaListaAbierta: boolean;
  alElegir: (departamento: Departamento | undefined) => void;
  alVerTodo: () => void;
}

export function OficinaEn3D({
  elegido,
  claveDelViaje,
  barra,
  tapadoALaIzquierda,
  estaLaListaAbierta,
  alElegir,
  alVerTodo,
}: PropiedadesOficinaEn3D) {
  const { colores, contenedorDeRotulos, zonaConFoco } = useOficinaEn3D();

  return (
    <>
      <figure aria-label={DESCRIPCION} className="h-full">
        <div
          ref={zonaConFoco}
          role="application"
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- recibe las teclas de la cámara
          tabIndex={0}
          aria-label="Cámara de la oficina"
          aria-describedby={ID_DE_LA_AYUDA}
          className="relative h-full outline-none after:pointer-events-none after:absolute after:inset-1 after:rounded-base after:outline-tinta focus-visible:after:outline-3"
        >
          <Canvas
            orthographic
            flat
            dpr={PIXELES_POR_PUNTO}
            shadows="percentage"
            frameloop="demand"
            className="cursor-grab touch-none active:cursor-grabbing"
          >
            <Camara
              elegido={elegido}
              claveDelViaje={claveDelViaje}
              tapadoALaIzquierda={tapadoALaIzquierda}
              zonaConFoco={zonaConFoco}
              alVerTodo={alVerTodo}
            />
            <VigilarContexto />
            <Escena colores={colores} elegido={elegido} />
            <ColocarRotulos contenedor={contenedorDeRotulos} elegido={elegido} barra={barra} />
            <ElegirZonas contenedorDeRotulos={contenedorDeRotulos} alElegir={alElegir} />
          </Canvas>
        </div>
        <Rotulos
          contenedor={contenedorDeRotulos}
          elegido={elegido}
          estaLaListaAbierta={estaLaListaAbierta}
        />
      </figure>
      <div
        className={cn(
          'sobre-cristal absolute bottom-margen left-margen flex gap-2 transition-[translate] duration-900 ease-camara motion-reduce:transition-none',
          !elegido && 'max-[65rem]:bottom-22',
          elegido && 'max-lateral:-translate-y-[calc(var(--spacing-alto-panel)+1rem)]',
        )}
      >
        <Button variant="flotante" onClick={alVerTodo}>
          Ver toda la oficina
        </Button>
        <AyudaDeTeclas />
      </div>
    </>
  );
}
