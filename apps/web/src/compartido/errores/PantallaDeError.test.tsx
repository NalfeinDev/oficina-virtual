import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ESCENAS, type NombreDeEscena } from '../ilustraciones/escenas';
import { nombrar } from '../ilustraciones/quien';
import { buscarRetratos } from '../../pruebas/buscar-retratos';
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
    const { quien, frase, explicacion, boton } = FALLOS[fallo];

    const aviso = screen.getByRole('alert');
    expect(aviso).toHaveTextContent(frase);
    expect(aviso).toHaveTextContent(nombrar(quien));
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(explicacion);
    expect(aviso.textContent).not.toMatch(PALABRAS_TECNICAS);

    await userEvent.click(screen.getByRole('button', { name: boton }));
    expect(alPulsar).toHaveBeenCalledOnce();
  });
});

const ESCENA_DE_CADA_FALLO: [Fallo, NombreDeEscena][] = [
  ['inesperado', 'kiro-papeles'],
  ['despacho', 'kiro-atascada'],
  ['enlaceIncompleto', 'clara-rota'],
  ['enlaceQueNoVale', 'clara-caducada'],
  ['altaTerminada', 'kiro-puerta'],
  ['paginaQueNoExiste', 'milo-perdido'],
  ['sinConexion', 'hugo-conexion'],
  ['sinWebGL', 'nora-cuadro'],
  ['vistaDetenida', 'nora-charco'],
  ['demasiadosIntentos', 'emma-espera'],
  ['sinPermiso', 'vera-candado'],
  ['sesionCaducada', 'vera-dormida'],
  ['falloNuestro', 'ignacio-caido'],
  ['correoEnviado', 'clara-avion'],
  ['contrasenaCambiada', 'vera-llave'],
];

it('ninguna pantalla repite dibujo', () => {
  const escenas = nombres.map((fallo) => FALLOS[fallo].escena);

  expect(new Set(escenas).size).toBe(nombres.length);
});

describe.each([
  ['a página completa', PaginaDeError],
  ['dentro de un panel', PantallaDeError],
])('las imágenes, %s', (_, Pantalla) => {
  it.each(ESCENA_DE_CADA_FALLO)('«%s» enseña %s, y la describe', (fallo, escena) => {
    render(<Pantalla fallo={fallo} alPulsar={() => {}} />);

    const imagen = screen.getByRole('img', { name: ESCENAS[escena] });
    expect(imagen).toHaveAttribute('src', expect.stringMatching(`${escena}-480.webp`));
    expect(imagen).toHaveAttribute(
      'srcset',
      expect.stringMatching(`${escena}-850.webp[^ ]* (2x|850w)`),
    );
    expect(imagen.previousElementSibling).toHaveAttribute('type', 'image/avif');
  });

  it.each(nombres)('«%s» se firma con el nombre y su retrato', (fallo) => {
    render(<Pantalla fallo={fallo} alPulsar={() => {}} />);
    const nombre = nombrar(FALLOS[fallo].quien);

    expect(buscarRetratos(screen.getByText(nombre))).toEqual([nombre.toLowerCase()]);
  });

  it.each([
    ['falloNuestro', 'Ignacio'],
    ['correoEnviado', 'Clara'],
    ['contrasenaCambiada', 'Vera'],
  ] as const)('«%s» lo firma %s', (fallo, nombre) => {
    render(<Pantalla fallo={fallo} alPulsar={() => {}} />);

    expect(screen.getByText(nombre)).toBeVisible();
  });

  it('lo que se dice va sin comillas', () => {
    render(<Pantalla fallo="sinConexion" alPulsar={() => {}} />);

    expect(screen.getByText(FALLOS.sinConexion.frase).textContent).not.toMatch(/[«»]/);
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
