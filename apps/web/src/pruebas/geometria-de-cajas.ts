import type { Caja } from '../oficina/zonas/cajas';

export function medirExtremos({ centroDeLaBase, medidas }: Caja) {
  const [x, y, z] = centroDeLaBase;
  const [ancho, alto, fondo] = medidas;
  return {
    x: [x - ancho / 2, x + ancho / 2],
    y: [y, y + alto],
    z: [z - fondo / 2, z + fondo / 2],
  } as const;
}

export function seCruzan(una: Caja, otra: Caja): boolean {
  const [a, b] = [medirExtremos(una), medirExtremos(otra)];
  return (['x', 'y', 'z'] as const).every((eje) => a[eje][0] < b[eje][1] && b[eje][0] < a[eje][1]);
}

export function listarCruces(cajas: Caja[]): [number, number][] {
  return cajas.flatMap((una, i) =>
    cajas
      .slice(i + 1)
      .flatMap((otra, j): [number, number][] => (seCruzan(una, otra) ? [[i, i + 1 + j]] : [])),
  );
}
