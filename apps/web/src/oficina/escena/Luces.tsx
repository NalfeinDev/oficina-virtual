import type { DirectionalLight } from 'three';

import { CENTRO_DEL_SUELO } from '../configuracion/medidas';
import { useSombrasFijas } from './useSombrasFijas';

const LUZ_CALIDA = '#fff0dc';
const LUZ_DEL_CIELO = '#fffaf3';
const REBOTE_DEL_SUELO = '#e8d6bd';
const INTENSIDAD_PRINCIPAL = 1.7;
const INTENSIDAD_AMBIENTE = 1.9;

const DESDE_DONDE_ILUMINA = { x: 5, y: 30, z: 18 };
const RADIO_ILUMINADO = 24;
const PIXELES_DEL_MAPA_DE_SOMBRAS = 2048;
const SUAVIDAD_DEL_BORDE = 4;

export function Luces() {
  const { x, z } = CENTRO_DEL_SUELO;
  useSombrasFijas();

  return (
    <>
      <hemisphereLight args={[LUZ_DEL_CIELO, REBOTE_DEL_SUELO, INTENSIDAD_AMBIENTE]} />
      <directionalLight
        onUpdate={apuntarAlCentro}
        color={LUZ_CALIDA}
        intensity={INTENSIDAD_PRINCIPAL}
        position={[x + DESDE_DONDE_ILUMINA.x, DESDE_DONDE_ILUMINA.y, z + DESDE_DONDE_ILUMINA.z]}
        castShadow
        shadow-mapSize={[PIXELES_DEL_MAPA_DE_SOMBRAS, PIXELES_DEL_MAPA_DE_SOMBRAS]}
        shadow-radius={SUAVIDAD_DEL_BORDE}
        shadow-normalBias={0.04}
        shadow-camera-left={-RADIO_ILUMINADO}
        shadow-camera-right={RADIO_ILUMINADO}
        shadow-camera-top={RADIO_ILUMINADO}
        shadow-camera-bottom={-RADIO_ILUMINADO}
        shadow-camera-far={80}
      />
    </>
  );
}

function apuntarAlCentro({ target }: DirectionalLight): void {
  target.position.set(CENTRO_DEL_SUELO.x, 0, CENTRO_DEL_SUELO.z);
  target.updateMatrixWorld();
}
