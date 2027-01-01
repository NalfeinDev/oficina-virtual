import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { buscarRetratos } from '../../pruebas/buscar-retratos';
import { ListaDeDepartamentos } from './ListaDeDepartamentos';
import { useListaPlegable } from './useListaPlegable';

beforeEach(() => {
  vi.stubGlobal('innerWidth', 1920);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

function Lista() {
  const { estaAbierta, primerEnlace, abrirOPlegar } = useListaPlegable();
  return (
    <ListaDeDepartamentos
      estaAbierta={estaAbierta}
      primerEnlace={primerEnlace}
      alAbrirOPlegar={abrirOPlegar}
    />
  );
}

function pintarEn(direccion: string) {
  render(
    <MemoryRouter initialEntries={[direccion]}>
      <Lista />
    </MemoryRouter>,
  );
}

it('tiene los nueve departamentos, y ninguna zona común', () => {
  pintarEn('/');
  const lista = within(screen.getByRole('navigation', { name: 'Departamentos' }));
  const enlaces = lista.getAllByRole('link').map((enlace) => enlace.textContent);

  expect(enlaces).toEqual(DEPARTAMENTOS.map((id) => FICHAS_DE_DEPARTAMENTOS[id].nombre));
});

it('cada uno lleva el retrato de su agente, sin repetirlo a quien escucha la pantalla', () => {
  pintarEn('/');

  expect(buscarRetratos(screen.getByRole('navigation'))).toEqual(
    DEPARTAMENTOS.map((id) => FICHAS_DE_DEPARTAMENTOS[id].avatar.toLowerCase()),
  );
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

it('dice cuál está elegido', () => {
  pintarEn('/salud');

  expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName('Salud y bienestar');
});

it('se elige y se pliega solo con el teclado, sin perder el foco', async () => {
  const usuaria = userEvent.setup();
  pintarEn('/');
  const boton = screen.getByRole('button', { name: 'Departamentos', expanded: true });

  await usuaria.tab();
  await usuaria.tab();
  await usuaria.keyboard('{Enter}');
  expect(screen.getByRole('link', { current: 'page' })).toHaveFocus();

  await usuaria.tab({ shift: true });
  await usuaria.keyboard('{Enter}');
  expect(boton).toHaveFocus();
  expect(boton).toHaveAttribute('aria-expanded', 'false');
  expect(document.getElementById(boton.getAttribute('aria-controls') ?? '')).toHaveAttribute(
    'inert',
  );
});

it('en una ventana estrecha empieza plegada', () => {
  vi.stubGlobal('innerWidth', 1280);
  pintarEn('/');

  expect(screen.getByRole('button', { expanded: false })).toBeVisible();
});

it.each([1920, 390])('a %i de ancho, la configuración está a la vista', (ancho) => {
  vi.stubGlobal('innerWidth', ancho);
  pintarEn('/');

  expect(screen.getByRole('link', { name: 'Configuración' })).toHaveAttribute(
    'href',
    '/configuracion',
  );
});
