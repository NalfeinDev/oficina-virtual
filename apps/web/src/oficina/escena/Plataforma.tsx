import type { BufferGeometry } from 'three';

import { pedirMaterialCompartido } from './materiales';

export function Plataforma({ geometria, color }: { geometria: BufferGeometry; color: string }) {
  return (
    <mesh
      name="plataforma"
      geometry={geometria}
      material={pedirMaterialCompartido(color)}
      castShadow
      receiveShadow
    />
  );
}
