import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

import { listarMes } from '../../../compartido/fechas/dias';
import { EsqueletoDelMes } from './EsqueletoDelMes';
import { EsqueletoDelPanel } from './EsqueletoDelPanel';

const contarColumnas = (contenedor: Element) =>
  contenedor.querySelector('.grid-cols-7')?.children.length;

it('el del panel enseña la semana solo a quien la tiene', () => {
  expect(contarColumnas(render(<EsqueletoDelPanel departamento="hogar" />).container)).toBe(7);
  expect(
    contarColumnas(render(<EsqueletoDelPanel departamento="salud" />).container),
  ).toBeUndefined();
});

it('el del mes tiene las casillas del mes de verdad', () => {
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const { container } = render(<EsqueletoDelMes />);
  expect(contarColumnas(container)).toBe(listarMes(hoy).length);
});
