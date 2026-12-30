import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { create } from '@react-three/test-renderer';
import { Color } from 'three';
import { expect, it } from 'vitest';

import { COLORES_DE_PRUEBA } from '../../pruebas/colores-de-prueba';
import { calcularCentroDeZona } from '../configuracion/plano';
import { Escena } from './Escena';

it('cada departamento tiene su plataforma, en su sitio y de su color', async () => {
  const { scene, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);

  for (const id of DEPARTAMENTOS) {
    const plataforma = scene.findByProps({ name: id }).instance;

    expect(plataforma.position).toMatchObject(calcularCentroDeZona(id));
    expect(plataforma).toHaveProperty('material.color', new Color(COLORES_DE_PRUEBA.zonas[id]));
  }
  await unmount();
});

it('cambiar el color de una zona no toca las demás', async () => {
  const { scene, update, unmount } = await create(<Escena colores={COLORES_DE_PRUEBA} />);
  const zonas = { ...COLORES_DE_PRUEBA.zonas, salud: '#112233' };
  await update(<Escena colores={{ ...COLORES_DE_PRUEBA, zonas }} />);

  for (const id of DEPARTAMENTOS) {
    const plataforma = scene.findByProps({ name: id }).instance;
    expect(plataforma).toHaveProperty('material.color', new Color(zonas[id]));
  }
  await unmount();
});
