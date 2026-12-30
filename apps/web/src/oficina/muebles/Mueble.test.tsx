import { create } from '@react-three/test-renderer';
import { Color, Mesh } from 'three';
import { expect, it } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { CATALOGO, type TipoDeMueble } from './catalogo';
import { Mueble } from './Mueble';

const { muebles, zonas } = COLORES_DE_PRUEBA;

function pintar(tipo: TipoDeMueble, girada?: true) {
  const giro = girada && { girada };
  return <Mueble tipo={tipo} x={1} z={2} {...giro} colorDeZona={zonas.salud} colores={muebles} />;
}

function pintarPareja() {
  return (
    <>
      {pintar('sofa')}
      {pintar('puf')}
    </>
  );
}

it('girar un mueble cambia el ancho por el fondo', async () => {
  const [ancho, alto, fondo] = CATALOGO.sofa.medidas;
  const { scene, update, unmount } = await create(pintar('sofa'));
  const sofa = scene.findByProps({ name: 'sofa' }).instance;
  expect(sofa.position).toMatchObject({ x: 1, y: 0, z: 2 });
  expect(sofa.scale).toMatchObject({ x: ancho, y: alto, z: fondo });

  await update(pintar('sofa', true));
  expect(sofa.scale).toMatchObject({ x: fondo, y: alto, z: ancho });
  await unmount();
});

it.each([
  ['sofa', zonas.salud, false],
  ['nevera', muebles.claro, false],
  ['invernadero', muebles.cristal, true],
] as const)('%s lleva su color, y solo el cristal deja ver lo de detrás', async (...caso) => {
  const [tipo, color, esTransparente] = caso;
  const { scene, unmount } = await create(pintar(tipo));
  const mueble = scene.findByProps({ name: tipo }).instance;

  expect(mueble).toHaveProperty('material.color', new Color(color));
  expect(mueble).toHaveProperty('material.transparent', esTransparente);
  await unmount();
});

it('los del mismo color comparten material, y repintarlos no crea otro', async () => {
  const { scene, update, unmount } = await create(pintarPareja());
  const leerMaterial = (name: TipoDeMueble) => {
    const { instance } = scene.findByProps({ name });
    return instance instanceof Mesh ? instance.material : undefined;
  };
  const material = leerMaterial('sofa');
  expect(material).toBeDefined();

  await update(pintarPareja());
  expect(leerMaterial('sofa')).toBe(material);
  expect(leerMaterial('puf')).toBe(material);
  await unmount();
});
