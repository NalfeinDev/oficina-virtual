import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  fallarCon,
  noResponder,
  PETICION_ID,
  responderCon,
  responderVacio,
  simularEnvio,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { mirarAKiro } from '../pruebas/mirar-a-kiro';
import { pintarRutas } from '../pruebas/pintar-rutas';

vi.mock(import('./PaginaOficina'), () => ({ PaginaOficina: () => <h1>La oficina</h1> }));

const CORREO = 'vera@ejemplo.test';
const CONTRASENA = 'cuatro patos en bicicleta';
const PIDE_EL_CODIGO = responderCon({ siguiente: 'codigo' });

const campoCorreo = () => screen.getByLabelText('Correo');
const campoContrasena = () => screen.getByLabelText('Contraseña');
const campoCodigo = () => screen.getByLabelText('Código de 6 cifras');
const botonEntrar = () => screen.getByRole('button', { name: 'Entrar' });

async function escribirContrasena() {
  await userEvent.type(campoCorreo(), CORREO);
  await userEvent.type(campoContrasena(), CONTRASENA);
  await userEvent.click(botonEntrar());
}

async function llegarAlCodigo() {
  simularEnvio('/entrar', PIDE_EL_CODIGO);
  const pintado = pintarRutas('/entrar?volver=/gastos');
  await escribirContrasena();
  await screen.findByRole('heading', { name: 'Confirma que eres tú' });
  return pintado;
}

describe('Kiro, asomado a la tarjeta', () => {
  it('se tapa los ojos en la contraseña, también al verla, y vuelve a mirar al salir', async () => {
    pintarRutas('/entrar');
    expect(mirarAKiro()).toEqual(['kiro-asomado']);

    await userEvent.click(campoContrasena());
    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-sinmirar']));
    await userEvent.click(screen.getByRole('button', { name: 'Ver la contraseña' }));
    expect(mirarAKiro()).toEqual(['kiro-sinmirar']);
    expect(campoContrasena()).toHaveFocus();

    await userEvent.click(campoCorreo());
    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-asomado']));
  });

  it('en el segundo paso mira siempre', async () => {
    await llegarAlCodigo();

    expect(campoCodigo()).toHaveFocus();
    expect(mirarAKiro()).toEqual(['kiro-asomado']);
  });

  it('tras una pantalla de error vuelve a mirar', async () => {
    simularEnvio('/entrar', fallarCon('ERROR_INTERNO'));
    pintarRutas('/entrar');
    await userEvent.type(campoCorreo(), CORREO);
    await userEvent.type(campoContrasena(), `${CONTRASENA}{Enter}`);
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(mirarAKiro()).toEqual(['kiro-asomado']);
  });

  it('es un adorno: ni se lee ni recibe el foco', () => {
    pintarRutas('/entrar');

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});

describe('correo y contraseña', () => {
  it('recibe diciendo que la oficina espera', () => {
    pintarRutas('/entrar');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tu oficina te espera');
    expect(screen.getByText('Entra y vemos qué hay para hoy.')).toBeVisible();
  });

  it('los campos ayudan al gestor de contraseñas y al teclado del móvil', () => {
    pintarRutas('/entrar');

    expect(campoCorreo()).toHaveAttribute('autocomplete', 'username');
    expect(campoCorreo()).toHaveAttribute('type', 'email');
    expect(campoCorreo()).toHaveAttribute('autocapitalize', 'none');
    expect(campoCorreo()).toHaveAttribute('autocorrect', 'off');
    expect(campoCorreo()).toHaveAttribute('spellcheck', 'false');
    expect(campoContrasena()).toHaveAttribute('autocomplete', 'current-password');
  });

  it('se puede pegar, y ver la contraseña', async () => {
    pintarRutas('/entrar');
    await userEvent.click(campoContrasena());
    await userEvent.paste(CONTRASENA);
    expect(campoContrasena()).toHaveAttribute('type', 'password');

    await userEvent.click(screen.getByRole('button', { name: 'Ver la contraseña' }));

    expect(campoContrasena()).toHaveAttribute('type', 'text');
    expect(campoContrasena()).toHaveValue(CONTRASENA);
  });

  it('vacío, señala cada campo y no llama a la API', async () => {
    const recibidos = simularEnvio('/entrar', PIDE_EL_CODIGO);
    pintarRutas('/entrar');

    await userEvent.click(botonEntrar());

    expect(await screen.findByText('Escribe tu contraseña.')).toBeVisible();
    expect(campoCorreo()).toHaveAccessibleDescription('Escribe tu correo.');
    expect(campoCorreo()).toBeInvalid();
    expect(campoCorreo()).toHaveFocus();
    expect(recibidos).toEqual([]);
  });

  it('manda el correo sin mayúsculas ni espacios, y pide el código', async () => {
    const recibidos = simularEnvio('/entrar', PIDE_EL_CODIGO);
    pintarRutas('/entrar');
    await userEvent.type(campoCorreo(), '  Vera@Ejemplo.test ');
    await userEvent.type(campoContrasena(), `${CONTRASENA}{Enter}`);

    expect(await screen.findByLabelText('Código de 6 cifras')).toHaveFocus();
    expect(recibidos).toEqual([{ correo: CORREO, contrasena: CONTRASENA }]);
  });

  it('mientras comprueba, lo dice y no deja enviar dos veces', async () => {
    simularEnvio('/entrar', noResponder);
    pintarRutas('/entrar');
    await escribirContrasena();

    expect(await screen.findByRole('button', { name: 'Comprobando…' })).toBeDisabled();
  });

  it('desde un dispositivo de confianza entra sin código', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'oficina' }));
    simularSesion();
    const { enrutador } = pintarRutas('/entrar?volver=/salud');
    await escribirContrasena();

    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(enrutador.state.location.pathname).toBe('/salud');
  });

  it.each([
    ['no coinciden', fallarCon('CREDENCIALES_NO_VALIDAS'), 'Mensaje de CREDENCIALES_NO_VALIDAS.'],
    ['no hay conexión', sinConexion, /No hay conexión con la oficina/],
  ])(
    'si %s, lo dice, conserva lo escrito y vuelve a la contraseña',
    async (_, responder, texto) => {
      simularEnvio('/entrar', responder, PIDE_EL_CODIGO);
      pintarRutas('/entrar');
      await escribirContrasena();

      expect(await screen.findByRole('alert')).toHaveTextContent(texto);
      expect(campoCorreo()).toHaveValue(CORREO);
      expect(campoContrasena()).toHaveValue(CONTRASENA);
      await waitFor(() => expect(campoContrasena()).toHaveFocus());

      await userEvent.click(botonEntrar());
      expect(await screen.findByLabelText('Código de 6 cifras')).toBeVisible();
    },
  );

  it('un fallo nuestro enseña su código, y al reintentar sigue lo escrito', async () => {
    simularEnvio('/entrar', fallarCon('ERROR_INTERNO'));
    pintarRutas('/entrar');
    await escribirContrasena();
    expect(await screen.findByText(PETICION_ID)).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(campoCorreo()).toHaveValue(CORREO);
    expect(campoContrasena()).toHaveValue(CONTRASENA);
  });

  it('demasiados intentos: dice cuánto falta y ofrece recuperar la contraseña', async () => {
    simularEnvio('/entrar', fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 1 }));
    const { enrutador } = pintarRutas('/entrar');
    await escribirContrasena();

    expect(await screen.findByRole('timer')).toHaveTextContent('Faltan 1 segundo');
    const volver = screen.getByRole('button', { name: 'Volver a probar' });
    await waitFor(() => expect(volver).toBeEnabled(), { timeout: 3000 });
    await userEvent.click(volver);
    expect(campoCorreo()).toHaveValue(CORREO);

    await userEvent.click(screen.getByRole('link', { name: 'He olvidado la contraseña' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('¿Has olvidado');
    await userEvent.click(screen.getByRole('button', { name: 'Volver a entrar' }));
    expect(enrutador.state.location.pathname).toBe('/entrar');
  });
});

describe('código', () => {
  it('el campo abre el teclado numérico y recibe el código del sistema', async () => {
    await llegarAlCodigo();

    expect(campoCodigo()).toHaveAttribute('autocomplete', 'one-time-code');
    expect(campoCodigo()).toHaveAttribute('inputmode', 'numeric');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('entra, vuelve a donde iba y no deja nada de antes en la caché', async () => {
    const recibidos = simularEnvio('/codigo', responderVacio);
    simularSesion();
    const { enrutador, clienteDeConsultas } = await llegarAlCodigo();
    clienteDeConsultas.setQueryData(['de otra cuenta'], 'dato');
    await userEvent.click(screen.getByText('No pedirme el código aquí durante 30 días'));
    await userEvent.click(campoCodigo());
    await userEvent.paste('123 456');

    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(enrutador.state.location.pathname).toBe('/gastos');
    expect(recibidos).toEqual([{ codigo: '123456', confiar: true }]);
    expect(clienteDeConsultas.getQueryData(['de otra cuenta'])).toBeUndefined();
  });

  it.each(['', '12345', 'abcdef'])('con «%s» pide las 6 cifras sin llamar', async (codigo) => {
    const recibidos = simularEnvio('/codigo', responderVacio);
    await llegarAlCodigo();
    if (codigo) await userEvent.type(campoCodigo(), codigo);
    await userEvent.click(botonEntrar());

    expect(await screen.findByText(/Escribe las 6 cifras/)).toBeVisible();
    expect(recibidos).toEqual([]);
  });

  it('se envía solo con la sexta cifra, una sola vez aunque pulse Intro', async () => {
    const recibidos = simularEnvio('/codigo', noResponder);
    await llegarAlCodigo();
    await userEvent.type(campoCodigo(), '12345');
    expect(recibidos).toEqual([]);

    await userEvent.type(campoCodigo(), '6{Enter}7{Enter}');

    expect(await screen.findByRole('button', { name: 'Comprobando…' })).toBeDisabled();
    expect(campoCodigo()).toHaveAttribute('readonly');
    expect(recibidos).toEqual([{ codigo: '123456', confiar: false }]);
  });

  it.each([
    ['es malo', 'CODIGO_NO_VALIDO', ''],
    ['ya se ha usado', 'CODIGO_YA_USADO', ''],
    ['no hay conexión', undefined, '123456'],
  ] as const)('si %s, lo dice y conserva la casilla', async (_, codigo, queda) => {
    const recibidos = simularEnvio(
      '/codigo',
      codigo ? fallarCon(codigo) : sinConexion,
      noResponder,
    );
    await llegarAlCodigo();
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.type(campoCodigo(), '123456');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      codigo ? `Mensaje de ${codigo}.` : /No hay conexión/,
    );
    await waitFor(() => expect(campoCodigo()).toHaveValue(queda));
    expect(screen.getByRole('checkbox')).toBeChecked();
    await waitFor(() => expect(campoCodigo()).toHaveFocus());

    if (queda) await userEvent.click(botonEntrar());
    else await userEvent.type(campoCodigo(), '654321');
    await waitFor(() => expect(recibidos).toHaveLength(2));
  });

  it('tras un fallo nuestro se vuelve al código', async () => {
    simularEnvio('/codigo', fallarCon('ERROR_INTERNO'));
    await llegarAlCodigo();
    await userEvent.type(campoCodigo(), '123456{Enter}');

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(campoCodigo()).toHaveValue('123456');
  });

  it('si el paso caduca, vuelve a la contraseña y explica por qué', async () => {
    simularEnvio('/codigo', fallarCon('PASO_CADUCADO'));
    await llegarAlCodigo();
    await userEvent.type(campoCodigo(), '123456{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('Escribe otra vez tu contraseña');
    expect(campoCorreo()).toHaveValue(CORREO);
    expect(campoContrasena()).toHaveValue('');
  });

  it('sin el móvil se entra con un código de recuperación', async () => {
    const recibidos = simularEnvio('/codigo', responderVacio);
    simularSesion();
    await llegarAlCodigo();
    await userEvent.type(campoCodigo(), '12');
    await userEvent.click(screen.getByRole('button', { name: 'No tengo el móvil' }));

    const campo = screen.getByLabelText('Código de recuperación');
    expect(campo).toHaveFocus();
    expect(campo).toHaveValue('');
    expect(campo).toHaveAttribute('inputmode', 'text');
    await userEvent.type(campo, 'abcd-efgh-jkmn{Enter}');

    await userEvent.click(await screen.findByRole('button', { name: 'Seguir a la oficina' }));
    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(recibidos).toEqual([{ codigo: 'ABCDEFGHJKMN', confiar: false }]);
  });

  it('si la sexta cifra y el botón llegan a la vez, solo se envía una', async () => {
    const recibidos = simularEnvio('/codigo', noResponder);
    await llegarAlCodigo();
    const entrar = botonEntrar();

    act(() => {
      fireEvent.change(campoCodigo(), { target: { value: '123456' } });
      fireEvent.click(entrar);
    });

    expect(await screen.findByRole('button', { name: 'Comprobando…' })).toBeDisabled();
    expect(recibidos).toEqual([{ codigo: '123456', confiar: false }]);
  });

  it('un código de recuperación mal escrito se queda para corregirlo, o se vuelve al móvil', async () => {
    simularEnvio('/codigo', fallarCon('CODIGO_NO_VALIDO'));
    await llegarAlCodigo();
    await userEvent.click(screen.getByRole('button', { name: 'No tengo el móvil' }));
    const campo = screen.getByLabelText('Código de recuperación');
    await userEvent.type(campo, 'abcd-efgh-jkmn{Enter}');
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(campo).toHaveValue('abcd-efgh-jkmn');

    await userEvent.click(screen.getByRole('button', { name: 'Usar el móvil' }));

    expect(campoCodigo()).toHaveFocus();
    expect(campoCodigo()).toHaveValue('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('se puede volver atrás, con el correo puesto', async () => {
    await llegarAlCodigo();
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }));

    expect(campoCorreo()).toHaveValue(CORREO);
  });

  it('si el móvil recarga la página al cambiar de aplicación, sigue en el código', async () => {
    const { enrutador } = await llegarAlCodigo();
    const { state, search } = enrutador.state.location;
    expect(state).toEqual({ paso: 'codigo', haCaducado: false });
    expect(search).toBe('?volver=/gastos');

    await act(() => enrutador.navigate('/entrar', { state: 'algo que no se entiende' }));

    expect(campoCorreo()).toBeVisible();
  });
});
