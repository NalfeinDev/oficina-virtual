import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fallarCon,
  noResponder,
  responderVacio,
  simularEnvio,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';
import { servidorSimulado } from '../pruebas/servidor-simulado';
import { simularVentanaEstrecha } from '../pruebas/ventana-estrecha';

type Respuesta = () => Response | Promise<Response>;

const AHORA = new Date('2027-01-10T18:00:00Z');
const HARA_FALTA_TODO = 'Para volver a entrar hará falta la contraseña y el código.';

const ESTE = {
  id: '0197c9a0-0000-7000-8000-000000000001',
  dispositivo: 'Safari en iPhone',
  sesion: {
    creadaEn: '2027-01-10T17:20:00Z',
    ultimoUsoEn: '2027-01-10T17:55:00Z',
    sitio: null as string | null,
  },
  confianza: {
    id: '0197c9a0-0000-7000-8000-000000000011',
    caducaEn: '2027-02-09T17:20:00Z',
  },
  esElActual: true,
  esDeEsteDispositivo: true,
  otrasDelDispositivo: 0,
};
const OTRO = {
  ...ESTE,
  id: '0197c9a0-0000-7000-8000-000000000002',
  dispositivo: 'Firefox en Linux',
  sesion: {
    creadaEn: '2027-01-07T12:00:00Z',
    ultimoUsoEn: '2027-01-09T08:05:00Z',
    sitio: 'cerca de Oviedo, Asturias (aproximado)',
  },
  confianza: null,
  esElActual: false,
  esDeEsteDispositivo: false,
};
const SIN_ABRIR = {
  ...OTRO,
  id: '0197c9a0-0000-7000-8000-000000000003',
  dispositivo: 'Chrome en Android',
  sesion: null,
  confianza: {
    id: '0197c9a0-0000-7000-8000-000000000003',
    caducaEn: '2027-01-20T10:00:00Z',
  },
};
const LISTA = 'Desde dónde has entrado';
const CERRAR_EL_OTRO = 'Cerrar la sesión de Firefox en Linux';

interface AccesoSimulado {
  id: string;
  dispositivo?: string;
  confianza?: object | null;
}

let accesos: AccesoSimulado[];

const paginar = (elementos: object[], pagina = 1) => ({
  elementos: elementos.slice((pagina - 1) * 10, pagina * 10),
  pagina,
  elementosPorPagina: 10,
  totalElementos: elementos.length,
  totalPaginas: Math.ceil(elementos.length / 10),
});
const leerPagina = (request: Request) => Number(new URL(request.url).searchParams.get('pagina'));

function simularLista(responder: Respuesta) {
  servidorSimulado.use(http.get('*/api/acceso/accesos', responder));
}

function simularBorrado(ruta: string, responder: Respuesta = responderVacio) {
  const pedidos: string[] = [];
  servidorSimulado.use(
    http.delete(`*/api/acceso/${ruta}`, ({ request }) => {
      pedidos.push(new URL(request.url).pathname);
      return responder();
    }),
  );
  return pedidos;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: AHORA });
  accesos = [ESTE, OTRO, SIN_ABRIR];
  simularSesion();
  servidorSimulado.use(
    http.get('*/api/acceso/accesos', ({ request }) =>
      HttpResponse.json(paginar(accesos, leerPagina(request))),
    ),
    http.get('*/api/acceso/accesos/:id', ({ params }) => {
      const acceso = accesos.find(({ id }) => id === params['id']);
      return acceso ? HttpResponse.json(acceso) : fallarCon('NO_ENCONTRADO')();
    }),
  );
  return () => vi.useRealTimers();
});

const lista = () => screen.findByRole('list', { name: LISTA });
const leerLista = async () =>
  within(await lista())
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent);
const pulsar = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));
const dialogo = () => screen.getByRole('alertdialog');
const pulsarEnElDialogo = (name: string) =>
  userEvent.click(within(dialogo()).getByRole('button', { name }));
const leerAvisos = () =>
  within(dialogo())
    .getAllByRole('paragraph')
    .filter((parrafo) => getComputedStyle(parrafo).display !== 'none')
    .map(({ textContent }) => textContent);

describe('lo que se ve', () => {
  it('una sola lista, con el actual primero y un detalle por fila', async () => {
    pintarRutas('/configuracion');

    expect(await leerLista()).toEqual([
      'Safari en iPhoneEste dispositivo',
      'Firefox en LinuxUsado ayer a las 9:05Cerrar',
      'Chrome en AndroidSin abrirOlvidar',
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Seguridad' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Volver a la oficina' })).toHaveAttribute('href', '/');
    expect(screen.getByText('Lo que te hace falta para entrar.')).toBeVisible();
    expect(screen.getByText('Si algún dispositivo no te suena, ciérralo.')).toBeVisible();
  });

  it('si solo está el actual, no ofrece cerrar los demás', async () => {
    accesos = [ESTE];
    pintarRutas('/configuracion');

    expect(await leerLista()).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Cerrar todos los demás' })).toBeNull();
  });

  it('mientras carga lo dice', async () => {
    simularLista(noResponder);
    pintarRutas('/configuracion');

    expect(await screen.findByText('Un momento…')).toBeVisible();
  });

  it('si la lista falla, lo demás sigue y se puede reintentar', async () => {
    servidorSimulado.use(http.get('*/api/acceso/accesos', sinConexion, { once: true }));
    pintarRutas('/configuracion');

    expect(await screen.findByRole('alert')).toHaveTextContent(/^No hay conexión con la oficina/);
    expect(screen.getByRole('button', { name: /^Contraseña/ })).toBeVisible();
    await pulsar('Reintentar');
    expect(await lista()).toBeVisible();
  });

  it('sin sesión va a entrar y recuerda dónde estaba', async () => {
    simularSesion(fallarCon('SIN_SESION'));
    const { enrutador } = pintarRutas('/configuracion');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
    expect(enrutador.state.location.search).toBe('?volver=%2Fconfiguracion');
  });
});

describe('de 10 en 10', () => {
  beforeEach(() => {
    accesos = [
      ESTE,
      ...Array.from({ length: 10 }, (_, i) => ({
        ...OTRO,
        id: `0197c9a0-0000-7000-8000-0000000001${String(i).padStart(2, '0')}`,
      })),
    ];
  });

  it('pasa de página y la dirección la recuerda', async () => {
    const { enrutador } = pintarRutas('/configuracion');
    expect(await leerLista()).toHaveLength(10);

    await pulsar('Siguiente');

    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(await leerLista()).toHaveLength(1);
    expect(enrutador.state.location.search).toBe('?accesos=2');
    await pulsar('Anterior');
    expect(await screen.findByText('Página 1 de 2')).toBeVisible();
  });

  it('desde una página que ya no existe se vuelve a la última', async () => {
    pintarRutas('/configuracion?accesos=9');

    await pulsar('Anterior');

    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(await leerLista()).toHaveLength(1);
  });

  it('una página escrita a mano que no es un número enseña la primera', async () => {
    pintarRutas('/configuracion?accesos=patata');

    expect(await screen.findByText('Página 1 de 2')).toBeVisible();
  });

  it('al volver de un acceso sigue en la misma página', async () => {
    const { enrutador } = pintarRutas('/configuracion?accesos=2');

    await userEvent.click(await screen.findByRole('link', { name: /^Firefox en Linux/ }));
    await userEvent.click(await screen.findByRole('link', { name: 'Volver a Seguridad' }));

    expect(enrutador.state.location).toMatchObject({
      pathname: '/configuracion',
      search: '?accesos=2',
    });
  });
});

const abrir = (acceso: { id: string }) => pintarRutas(`/configuracion/accesos/${acceso.id}`);
const leerDatos = async (nombre: string) =>
  (await screen.findByText(nombre)).parentElement?.textContent;

describe('la pantalla de un acceso', () => {
  it('se abre desde su fila y cuenta el resto', async () => {
    accesos = [ESTE, { ...OTRO, confianza: SIN_ABRIR.confianza }];
    pintarRutas('/configuracion');

    await userEvent.click(await screen.findByRole('link', { name: /^Firefox en Linux/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Firefox en Linux' }),
    ).toBeVisible();
    expect(await leerDatos('Entró')).toBe('Entróhace 3 días');
    expect(await leerDatos('Último uso')).toBe('Último usoayer a las 9:05');
    expect(await leerDatos('Dónde')).toBe('Dóndecerca de Oviedo, Asturias (aproximado)');
    expect(await leerDatos('No pide el código')).toBe('No pide el códigohasta el 20 de enero');
    expect(screen.getByText(/puede fallar, sobre todo con los datos del móvil/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'DB-IP.com' })).toHaveAttribute(
      'href',
      'https://db-ip.com',
    );
  });

  it('lo que no se sabe o no hay no se menciona', async () => {
    accesos = [{ ...ESTE, confianza: null }];
    abrir(ESTE);

    expect(await screen.findByText('Entró')).toBeVisible();
    expect(screen.queryByText('Dónde')).toBeNull();
    expect(screen.queryByRole('link', { name: 'DB-IP.com' })).toBeNull();
    expect(screen.queryByText('No pide el código')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Volver a pedir el código' })).toBeNull();
  });

  it('uno sin abrir solo se puede olvidar, y al hacerlo vuelve a la lista', async () => {
    const pedidos = simularBorrado('dispositivos/:id', () => {
      accesos = [ESTE, OTRO];
      return responderVacio();
    });
    const { enrutador } = abrir(SIN_ABRIR);
    expect(await screen.findByText('No pide el código')).toBeVisible();
    expect(screen.queryByText('Entró')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cerrar sesión aquí' })).toBeNull();

    await pulsar('Volver a pedir el código');
    expect(dialogo()).toHaveAccessibleName('¿Olvidar Chrome en Android?');
    await pulsarEnElDialogo('Olvidar el dispositivo');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
    expect(pedidos).toEqual([`/api/acceso/dispositivos/${SIN_ABRIR.confianza.id}`]);
    expect(await leerLista()).toHaveLength(2);
  });

  it('al cerrar la sesión de otro pregunta y vuelve a la lista', async () => {
    const pedidos = simularBorrado('sesiones/:id', () => {
      accesos = [ESTE];
      return responderVacio();
    });
    const { enrutador } = abrir(OTRO);

    await pulsar('Cerrar sesión aquí');
    expect(leerAvisos()).toEqual([HARA_FALTA_TODO]);
    await pulsarEnElDialogo('Cerrar la sesión');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
    expect(pedidos).toEqual([`/api/acceso/sesiones/${OTRO.id}`]);
  });

  it('en el actual, cerrar sesión es salir', async () => {
    const salidas = simularEnvio('/salir', responderVacio);
    const { enrutador } = abrir(ESTE);
    const boton = await screen.findByRole('button', { name: 'Cerrar sesión aquí' });
    simularSesion(fallarCon('SIN_SESION'));

    await userEvent.click(boton);

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
    expect(salidas).toHaveLength(1);
  });

  it('en el actual, si no se puede cerrar lo dice ahí mismo', async () => {
    simularEnvio('/salir', sinConexion);
    abrir(ESTE);

    await pulsar('Cerrar sesión aquí');

    expect(await screen.findByRole('alert')).toHaveTextContent(/la sesión puede seguir abierta/);
  });

  it('al volver a pedir el código en el actual, se queda y lo que ya no vale desaparece', async () => {
    simularBorrado('dispositivos/:id', () => {
      accesos = [{ ...ESTE, confianza: null }];
      return responderVacio();
    });
    const { enrutador } = abrir(ESTE);

    await pulsar('Volver a pedir el código');
    await pulsarEnElDialogo('Olvidar el dispositivo');

    await waitFor(() => expect(screen.queryByText('No pide el código')).toBeNull());
    expect(enrutador.state.location.pathname).toBe(`/configuracion/accesos/${ESTE.id}`);
  });

  it.each(['NO_ENCONTRADO', 'DATOS_NO_VALIDOS'] as const)(
    'si ya no está (%s), vuelve a la lista',
    async (codigo) => {
      servidorSimulado.use(http.get('*/api/acceso/accesos/:id', fallarCon(codigo)));
      const { enrutador } = pintarRutas('/configuracion/accesos/patata');

      await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
    },
  );

  it('mientras carga lo dice, y si falla se puede reintentar', async () => {
    servidorSimulado.use(http.get('*/api/acceso/accesos/:id', sinConexion, { once: true }));
    abrir(OTRO);

    expect(await screen.findByText('Un momento…')).toBeVisible();
    await pulsar('Reintentar');

    expect(await screen.findByText('Entró')).toBeVisible();
  });
});

describe('cerrar sesiones', () => {
  it.each([
    [{}, [HARA_FALTA_TODO]],
    [
      { otrasDelDispositivo: 1 },
      [HARA_FALTA_TODO, 'También se cerrará otra sesión abierta en ese dispositivo.'],
    ],
    [
      { otrasDelDispositivo: 2 },
      [HARA_FALTA_TODO, 'También se cerrarán otras 2 sesiones abiertas en ese dispositivo.'],
    ],
    [
      { esDeEsteDispositivo: true, otrasDelDispositivo: 1 },
      ['Es de este mismo dispositivo, así que seguirá siendo de confianza.'],
    ],
  ])('antes de cerrar otra dice lo que pasa (%j)', async (cambios, avisos) => {
    accesos = [ESTE, { ...OTRO, ...cambios }];
    const pedidos = simularBorrado('sesiones/:id');
    pintarRutas('/configuracion');

    await pulsar(CERRAR_EL_OTRO);

    expect(dialogo()).toHaveAccessibleName('¿Cerrar la sesión de Firefox en Linux?');
    expect(leerAvisos()).toEqual(avisos);
    expect(pedidos).toEqual([]);
  });

  it('al confirmar la cierra, pone la lista al día y el foco va al título', async () => {
    const pedidos = simularBorrado('sesiones/:id', () => {
      accesos = [ESTE];
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar(CERRAR_EL_OTRO);

    await pulsarEnElDialogo('Cerrar la sesión');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(pedidos).toEqual([`/api/acceso/sesiones/${OTRO.id}`]);
    await waitFor(async () => expect(await leerLista()).toHaveLength(1));
    await waitFor(() => expect(screen.getByRole('heading', { name: LISTA })).toHaveFocus());
  });

  it('cancelar o Esc no cierra nada y devuelve el foco al botón', async () => {
    const pedidos = simularBorrado('sesiones/:id');
    pintarRutas('/configuracion');

    for (const cancelar of [
      () => pulsarEnElDialogo('Cancelar'),
      () => userEvent.keyboard('{Escape}'),
    ]) {
      await pulsar(CERRAR_EL_OTRO);
      await cancelar();
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      await waitFor(() =>
        expect(screen.getByRole('button', { name: CERRAR_EL_OTRO })).toHaveFocus(),
      );
    }
    expect(pedidos).toEqual([]);
  });

  it('si otra persona ya la había cerrado, la lista se pone al día sin dar error', async () => {
    simularBorrado('sesiones/:id', () => {
      accesos = [ESTE];
      return fallarCon('NO_ENCONTRADO')();
    });
    pintarRutas('/configuracion');
    await pulsar(CERRAR_EL_OTRO);

    await pulsarEnElDialogo('Cerrar la sesión');

    await waitFor(async () => expect(await leerLista()).toHaveLength(1));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('sin conexión avisa, sigue en la lista y se puede repetir', async () => {
    simularBorrado('sesiones/:id', sinConexion);
    pintarRutas('/configuracion');
    await pulsar(CERRAR_EL_OTRO);

    await pulsarEnElDialogo('Cerrar la sesión');

    expect(await within(dialogo()).findByRole('alert')).toHaveTextContent(/^No hay conexión/);
    await pulsarEnElDialogo('Cancelar');
    expect(await leerLista()).toHaveLength(3);
    await pulsar(CERRAR_EL_OTRO);
    expect(within(dialogo()).queryByRole('alert')).toBeNull();
  });

  it('si después no se puede actualizar la lista, no desaparece', async () => {
    simularBorrado('sesiones/:id', () => {
      simularLista(sinConexion);
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar(CERRAR_EL_OTRO);

    await pulsarEnElDialogo('Cerrar la sesión');

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeVisible();
    expect(await leerLista()).toHaveLength(3);
  });

  it('cierra todas las demás', async () => {
    const pedidos = simularBorrado('sesiones');
    pintarRutas('/configuracion');
    await pulsar('Cerrar todos los demás');
    expect(dialogo()).toHaveAccessibleName('¿Cerrar todas las demás sesiones?');
    expect(leerAvisos()).toEqual(['Solo quedará abierta esta.', HARA_FALTA_TODO]);

    await pulsarEnElDialogo('Cerrar todas las demás');

    await waitFor(() => expect(pedidos).toEqual(['/api/acceso/sesiones']));
  });

  it('si a esta la han cerrado desde otro sitio, va a entrar', async () => {
    simularBorrado('sesiones', () => {
      simularSesion(fallarCon('SESION_CERRADA'));
      return fallarCon('SESION_CERRADA')();
    });
    const { enrutador } = pintarRutas('/configuracion');
    await pulsar('Cerrar todos los demás');

    await pulsarEnElDialogo('Cerrar todas las demás');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
  });
});

describe('olvidar un dispositivo', () => {
  it('sin abrir, lo olvida desde la lista', async () => {
    const pedidos = simularBorrado('dispositivos/:id', () => {
      accesos = [ESTE, OTRO];
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar('Olvidar Chrome en Android');
    expect(dialogo()).toHaveAccessibleName('¿Olvidar Chrome en Android?');
    expect(leerAvisos()).toEqual([HARA_FALTA_TODO]);

    await pulsarEnElDialogo('Olvidar el dispositivo');

    await waitFor(async () => expect(await leerLista()).toHaveLength(2));
    expect(pedidos).toEqual([`/api/acceso/dispositivos/${SIN_ABRIR.confianza.id}`]);
  });

  it.each([
    [
      { ...OTRO, confianza: SIN_ABRIR.confianza },
      [HARA_FALTA_TODO, 'También se cerrará otra sesión abierta en ese dispositivo.'],
    ],
    [ESTE, [HARA_FALTA_TODO, 'Es el que estás usando: esta sesión sigue abierta.']],
    [
      { ...ESTE, otrasDelDispositivo: 1 },
      [
        HARA_FALTA_TODO,
        'Es el que estás usando: esta sesión sigue abierta.',
        'También se cerrará otra sesión abierta en ese dispositivo.',
      ],
    ],
  ])('con la sesión abierta, dice qué más se cierra: %#', async (acceso, avisos) => {
    accesos = [acceso];
    pintarRutas(`/configuracion/accesos/${acceso.id}`);

    await pulsar('Volver a pedir el código');

    expect(leerAvisos()).toEqual(avisos);
  });
});

const leerPulsables = () =>
  [...document.querySelectorAll('a, button')].map(
    (elemento) => elemento.getAttribute('aria-label') ?? elemento.textContent,
  );

it('en ordenador se cierra la sesión desde la cabecera, justo después de volver', async () => {
  pintarRutas('/configuracion');
  await lista();

  expect(leerPulsables().slice(0, 2)).toEqual(['Volver a la oficina', 'Cerrar sesión']);
  expect(screen.getAllByRole('button', { name: 'Cerrar sesión' })).toHaveLength(1);
});

describe('en el móvil', () => {
  beforeEach(simularVentanaEstrecha);

  it('se cierra la sesión al final, después de todo lo demás', async () => {
    pintarRutas('/configuracion');
    await lista();

    expect(leerPulsables().slice(-2)).toEqual(['Cerrar todos los demás', 'Cerrar sesión']);
    expect(screen.getAllByRole('button', { name: 'Cerrar sesión' })).toHaveLength(1);
  });

  it('las preguntas llevan un título corto y dicen de qué dispositivo son', async () => {
    pintarRutas('/configuracion');

    await pulsar(CERRAR_EL_OTRO);
    expect(dialogo()).toHaveAccessibleName('¿Cerrar la sesión?');
    expect(leerAvisos()).toEqual(['Firefox en Linux', HARA_FALTA_TODO]);
    await pulsarEnElDialogo('Cancelar');

    await pulsar('Cerrar todos los demás');
    expect(dialogo()).toHaveAccessibleName('¿Cerrar las demás?');
    await pulsarEnElDialogo('Cancelar');

    await pulsar('Olvidar Chrome en Android');
    expect(dialogo()).toHaveAccessibleName('¿Olvidarlo?');
    expect(leerAvisos()[0]).toBe('Chrome en Android');
  });
});

describe('salir', () => {
  it.each([responderVacio, fallarCon('SIN_SESION')])(
    'va a entrar sin dejar nada guardado, también si ya estaba cerrada',
    async (responder) => {
      simularEnvio('/salir', responder);
      const { enrutador, clienteDeConsultas } = pintarRutas('/configuracion');
      await lista();
      simularSesion(fallarCon('SIN_SESION'));

      await pulsar('Cerrar sesión');

      await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
      expect(clienteDeConsultas.getQueryCache().getAll()).toEqual([]);
      await enrutador.navigate('/configuracion');
      await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
      expect(screen.queryByText('Firefox en Linux')).toBeNull();
    },
  );

  it.each([
    [sinConexion, /^No hay conexión y la sesión puede seguir abierta/],
    [fallarCon('ERROR_INTERNO'), /^Mensaje de ERROR_INTERNO/],
  ])('si el servidor no lo confirma, no dice que ha salido', async (responder, mensaje) => {
    simularEnvio('/salir', responder);
    const { enrutador } = pintarRutas('/configuracion');

    await pulsar('Cerrar sesión');

    expect(await screen.findByRole('alert')).toHaveTextContent(mensaje);
    expect(enrutador.state.location.pathname).toBe('/configuracion');
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeEnabled();
  });
});
