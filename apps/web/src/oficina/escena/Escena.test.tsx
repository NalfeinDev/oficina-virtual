import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { useThree } from '@react-three/fiber';
import { create } from '@react-three/test-renderer';
import { Color, DirectionalLight, Mesh, Vector3, type WebGLRenderer } from 'three';
import { expect, it } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { suavizarColor } from '../configuracion/colores';
import { CENTRO_DEL_SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { COMPOSICIONES } from '../zonas/composiciones';
import { Escena } from './Escena';

const MAXIMO_DE_MALLAS_CON_SITIO_PARA_CRECER = 100;

it('cada departamento tiene su zona, en su sitio y con su color suavizado', async () => {
  const { scene, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);

  for (const id of DEPARTAMENTOS) {
    const zona = scene.findByProps({ name: id });
    const color = new Color(suavizarColor(COLORES_DE_PRUEBA.zonas[id]));

    expect(zona.instance.position).toMatchObject(calcularCentroDeZona(id));
    expect(zona.findByProps({ name: 'plataforma' }).instance).toHaveProperty(
      'material.color',
      color,
    );
    expect(zona.findAllByProps({ name: 'personaje' })).toHaveLength(1);
    expect(zona.findAllByProps({ name: 'pared' })).toHaveLength(COMPOSICIONES[id].paredes.length);
  }
  await unmount();
});

it('las zonas comunes llevan su color neutro y no tienen personaje', async () => {
  const { scene, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);

  for (const { id, centro } of ZONAS_COMUNES) {
    const zona = scene.findByProps({ name: id });
    const plataforma = zona.findByProps({ name: 'plataforma' }).instance;

    expect(zona.instance.position).toMatchObject(centro);
    expect(plataforma).toHaveProperty(
      'material.color',
      new Color(COLORES_DE_PRUEBA.comunes.plataforma),
    );
    expect(zona.findAllByProps({ name: 'personaje' })).toEqual([]);
  }
  await unmount();
});

it('todo da y recibe sombra, menos el cristal', async () => {
  const { scene, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);
  const sombraDe = (name: string) => scene.findAllByProps({ name })[0]?.instance;

  expect(sombraDe('sofa')).toMatchObject({ castShadow: true, receiveShadow: true });
  expect(sombraDe('vitrina')).toMatchObject({ castShadow: false, receiveShadow: false });
  await unmount();
});

it('cambiar el color de una zona no toca las demás', async () => {
  const { scene, update, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);
  const zonas = { ...COLORES_DE_PRUEBA.zonas, salud: '#112233' };
  await update(<Escena colores={{ ...COLORES_DE_PRUEBA, zonas }} />);

  for (const id of DEPARTAMENTOS) {
    const plataforma = scene.findByProps({ name: id }).findByProps({ name: 'plataforma' }).instance;
    expect(plataforma).toHaveProperty('material.color', new Color(suavizarColor(zonas[id])));
  }
  await unmount();
});

it.each([
  ['madera', 'suelo', 'personaje'],
  ['personaje', 'personaje', 'suelo'],
] as const)('cambiar el color de %s solo cambia: %s', async (color, cambia, sigueIgual) => {
  const { scene, update, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);
  const leerMateriales = (name: string) =>
    scene
      .findAll(({ instance }) => instance instanceof Mesh && instance.name === name)
      .map(({ instance }) => (instance instanceof Mesh ? instance.material : undefined));
  const antes = leerMateriales(sigueIgual);
  await update(<Escena colores={{ ...COLORES_DE_PRUEBA, [color]: '#112233' }} />);

  for (const material of leerMateriales(cambia)) {
    expect(material).toHaveProperty('color', new Color('#112233'));
  }
  expect(leerMateriales(sigueIgual)).toEqual(antes);
  await unmount();
});

it('la oficina completa no se pasa de mallas', async () => {
  const { scene, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);

  const mallas = scene.findAll(({ instance }) => instance instanceof Mesh);
  expect(mallas.length).toBeGreaterThan(DEPARTAMENTOS.length);
  expect(mallas.length).toBeLessThanOrEqual(MAXIMO_DE_MALLAS_CON_SITIO_PARA_CRECER);
  await unmount();
});

it('el marco señala la zona elegida, con su color, y pasa a la siguiente', async () => {
  const { scene, update, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);
  expect(scene.findAllByProps({ name: 'marco' })).toEqual([]);

  for (const id of ['salud', 'gastos'] as const) {
    await update(<Escena colores={COLORES_DE_PRUEBA} elegido={id} />);
    const marco = scene.findByProps({ name: 'marco' }).instance;

    expect(marco.position).toMatchObject(calcularCentroDeZona(id));
    expect(marco).toHaveProperty('material.color', new Color(COLORES_DE_PRUEBA.zonas[id]));
  }
  await unmount();
});

it('la luz apunta al centro de la oficina, y las sombras se calculan una sola vez', async () => {
  let pintor: WebGLRenderer | undefined;
  function Espia() {
    pintor = useThree(({ gl }) => gl);
    return null;
  }
  const { scene, unmount } = await create(
    <>
      <Escena colores={COLORES_DE_PRUEBA} />
      <Espia />
    </>,
  );
  const luz = scene.findByType('DirectionalLight').instance;
  if (!(luz instanceof DirectionalLight)) throw new Error('Falta la luz');

  expect(luz.target.getWorldPosition(new Vector3())).toMatchObject({ ...CENTRO_DEL_SUELO, y: 0 });
  expect(new Vector3().setFromMatrixPosition(luz.target.matrixWorld).x).toBe(CENTRO_DEL_SUELO.x);
  expect(pintor?.shadowMap).toMatchObject({ autoUpdate: false, needsUpdate: true });
  await unmount();
});
