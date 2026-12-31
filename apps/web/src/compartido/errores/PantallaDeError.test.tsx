import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from '../departamentos/departamentos';
import { type Fallo, FALLOS } from './fallos';
import { PaginaDeError } from './PaginaDeError';
import { PantallaDeError } from './PantallaDeError';

const PALABRAS_TECNICAS = /error|webgl|api|http|servidor|undefined|null|\d{3}/i;
const nombres = Object.keys(FALLOS).filter((nombre): nombre is Fallo =>
  Object.hasOwn(FALLOS, nombre),
);

describe.each(nombres)('fallo «%s»', (fallo) => {
  it('lo cuenta un agente, sin palabras técnicas y con un botón que actúa', async () => {
    const alPulsar = vi.fn<() => void>();
    render(<PantallaDeError fallo={fallo} alPulsar={alPulsar} />);
    const { agente, frase, explicacion, boton } = FALLOS[fallo];

    const aviso = screen.getByRole('alert');
    expect(aviso).toHaveTextContent(frase);
    expect(aviso).toHaveTextContent(FICHAS_DE_DEPARTAMENTOS[agente].avatar);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(explicacion);
    expect(aviso.textContent).not.toMatch(PALABRAS_TECNICAS);

    await userEvent.click(screen.getByRole('button', { name: boton }));
    expect(alPulsar).toHaveBeenCalledOnce();
  });
});

it('a página completa, el foco empieza en la explicación y Tab lleva al botón', async () => {
  render(<PaginaDeError fallo="paginaQueNoExiste" alPulsar={() => {}} />);

  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Volver a la oficina' })).toHaveFocus();
});

describe('código del error', () => {
  const CODIGO = '7f3a-19c2';

  it('sin código no se enseña nada', () => {
    render(<PantallaDeError fallo="inesperado" alPulsar={() => {}} />);

    expect(screen.queryByRole('button', { name: 'Copiar el código' })).not.toBeInTheDocument();
  });

  it('se copia con su botón y lo confirma', async () => {
    const usuaria = userEvent.setup();
    render(<PantallaDeError fallo="inesperado" alPulsar={() => {}} identificador={CODIGO} />);

    await usuaria.click(screen.getByRole('button', { name: 'Copiar el código' }));

    expect(await screen.findByText('Copiado')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe(CODIGO);
  });

  it('si el navegador no deja copiar, lo dice', async () => {
    const usuaria = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('sin permiso'));
    render(<PantallaDeError fallo="inesperado" alPulsar={() => {}} identificador={CODIGO} />);

    await usuaria.click(screen.getByRole('button', { name: 'Copiar el código' }));

    expect(await screen.findByText(/selecciónalo a mano/)).toBeVisible();
  });
});

function avanzarUnSegundo() {
  act(() => {
    vi.advanceTimersByTime(1000);
  });
}

describe('demasiados intentos', () => {
  afterEach(() => vi.useRealTimers());

  it('cuenta lo que falta y se desbloquea solo', () => {
    vi.useFakeTimers();
    render(<PantallaDeError fallo="demasiadosIntentos" alPulsar={() => {}} esperaEnSegundos={2} />);
    const boton = screen.getByRole('button', { name: 'Volver a probar' });
    expect(screen.getByRole('timer')).toHaveTextContent('Faltan 2 segundos');
    expect(boton).toBeDisabled();

    avanzarUnSegundo();
    expect(screen.getByRole('timer')).toHaveTextContent('Faltan 1 segundo');
    avanzarUnSegundo();

    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Ya puedes seguir.');
    expect(boton).toBeEnabled();
  });
});
