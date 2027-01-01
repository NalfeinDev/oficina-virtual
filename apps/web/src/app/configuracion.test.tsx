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

const ESTA = {
  id: '0197c9a0-0000-7000-8000-000000000001',
  dispositivo: 'Safari en iPhone',
  sitio: null,
  creadaEn: '2027-01-10T17:20:00Z',
  ultimoUsoEn: '2027-01-10T17:55:00Z',
  esLaActual: true,
  esDeEsteDispositivo: true,
  otrasDelDispositivo: 0,
};
const OTRA = {
  ...ESTA,
  id: '0197c9a0-0000-7000-8000-000000000002',
  dispositivo: 'Firefox en Linux',
  creadaEn: '2027-01-07T12:00:00Z',
  ultimoUsoEn: '2027-01-09T08:05:00Z',
  esLaActual: false,
  esDeEsteDispositivo: false,
};
const ESTE_MOVIL = {
  id: '0197c9a0-0000-7000-8000-000000000003',
  nombre: 'Safari en iPhone',
  creadoEn: '2027-01-10T17:20:00Z',
  caducaEn: '2027-02-09T17:20:00Z',
  esEste: true,
  otrasSesiones: 0,
};

let sesiones: object[];
let dispositivos: object[];

const paginar = (elementos: object[], pagina = 1) => ({
  elementos: elementos.slice((pagina - 1) * 10, pagina * 10),
  pagina,
  elementosPorPagina: 10,
  totalElementos: elementos.length,
  totalPaginas: Math.ceil(elementos.length / 10),
});
const leerPagina = (request: Request) => Number(new URL(request.url).searchParams.get('pagina'));

function simularLista(que: 'sesiones' | 'dispositivos', responder: Respuesta) {
  servidorSimulado.use(http.get(`*/api/acceso/${que}`, responder));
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
  sesiones = [ESTA, OTRA];
  dispositivos = [ESTE_MOVIL];
  simularSesion();
  servidorSimulado.use(
    http.get('*/api/acceso/sesiones', ({ request }) =>
      HttpResponse.json(paginar(sesiones, leerPagina(request))),
    ),
    http.get('*/api/acceso/dispositivos', ({ request }) =>
      HttpResponse.json(paginar(dispositivos, leerPagina(request))),
    ),
  );
  return () => vi.useRealTimers();
});

const lista = (name: string) => screen.findByRole('list', { name });
const leerLista = async (name: string) =>
  within(await lista(name))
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
  it('sesiones y dispositivos, en lenguaje normal y con lo suyo marcado', async () => {
    pintarRutas('/configuracion');

    expect(await leerLista('Sesiones abiertas')).toEqual([
      'Safari en iPhoneEstaEntró hoy a las 18:20',
      'Firefox en LinuxEntró hace 3 días · Se usó ayer a las 9:05Cerrar',
    ]);
    expect(await leerLista('Dispositivos de confianza')).toEqual([
      'Safari en iPhoneEsteDe confianza hasta el 9 de febreroOlvidar',
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Seguridad' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Volver a la oficina' })).toHaveAttribute('href', '/');
  });

  it('con una sola sesión y ningún dispositivo, lo explica', async () => {
    sesiones = [ESTA];
    dispositivos = [];
    pintarRutas('/configuracion');

    expect(await screen.findByText('Solo está abierta esta.')).toBeVisible();
    expect(await screen.findByText(/No hay ninguno/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Cerrar todas las demás' })).toBeNull();
  });

  it('mientras carga lo dice', async () => {
    simularLista('sesiones', noResponder);
    pintarRutas('/configuracion');

    expect(await screen.findByText('Un momento…')).toBeVisible();
  });

  it('si una lista falla, la otra sigue y se puede reintentar', async () => {
    servidorSimulado.use(http.get('*/api/acceso/sesiones', sinConexion, { once: true }));
    pintarRutas('/configuracion');

    expect(await screen.findByRole('alert')).toHaveTextContent(/^No hay conexión con la oficina/);
    expect(await lista('Dispositivos de confianza')).toBeVisible();
    await pulsar('Reintentar');
    expect(await lista('Sesiones abiertas')).toBeVisible();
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
    sesiones = [
      ESTA,
      ...Array.from({ length: 10 }, (_, i) => ({
        ...OTRA,
        id: `0197c9a0-0000-7000-8000-0000000001${String(i).padStart(2, '0')}`,
      })),
    ];
  });

  it('pasa de página y la dirección la recuerda', async () => {
    const { enrutador } = pintarRutas('/configuracion');
    expect(await leerLista('Sesiones abiertas')).toHaveLength(10);

    await pulsar('Siguiente');

    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(await leerLista('Sesiones abiertas')).toHaveLength(1);
    expect(enrutador.state.location.search).toBe('?sesiones=2');
    await pulsar('Anterior');
    expect(await screen.findByText('Página 1 de 2')).toBeVisible();
  });

  it('desde una página que ya no existe se vuelve a la última', async () => {
    pintarRutas('/configuracion?sesiones=9&dispositivos=patata');

    await pulsar('Anterior');

    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(await leerLista('Dispositivos de confianza')).toHaveLength(1);
  });
});

it('dice desde dónde se entró, que puede fallar y de quién son los datos', async () => {
  sesiones = [{ ...ESTA, sitio: 'cerca de Oviedo, Asturias (aproximado)' }, OTRA];
  pintarRutas('/configuracion');

  expect(await screen.findByText('cerca de Oviedo, Asturias (aproximado)')).toBeVisible();
  expect(screen.getByText(/puede fallar, sobre todo con los datos del móvil/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'DB-IP.com' })).toHaveAttribute(
    'href',
    'https://db-ip.com',
  );
});

it('si no se sabe desde dónde, no lo menciona', async () => {
  pintarRutas('/configuracion');
  await leerLista('Sesiones abiertas');

  expect(screen.queryByRole('link', { name: 'DB-IP.com' })).not.toBeInTheDocument();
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
    sesiones = [ESTA, { ...OTRA, ...cambios }];
    const pedidos = simularBorrado('sesiones/:id');
    pintarRutas('/configuracion');

    await pulsar('Cerrar la sesión de Firefox en Linux');

    expect(dialogo()).toHaveAccessibleName('¿Cerrar la sesión de Firefox en Linux?');
    expect(leerAvisos()).toEqual(avisos);
    expect(pedidos).toEqual([]);
  });

  it('al confirmar la cierra, pone la lista al día y el foco va al título', async () => {
    const pedidos = simularBorrado('sesiones/:id', () => {
      sesiones = [ESTA];
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar('Cerrar la sesión de Firefox en Linux');

    await pulsarEnElDialogo('Cerrar la sesión');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(pedidos).toEqual([`/api/acceso/sesiones/${OTRA.id}`]);
    expect(await leerLista('Sesiones abiertas')).toHaveLength(1);
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Sesiones abiertas' })).toHaveFocus(),
    );
  });

  it('cancelar o Esc no cierra nada y devuelve el foco al botón', async () => {
    const pedidos = simularBorrado('sesiones/:id');
    pintarRutas('/configuracion');

    for (const cancelar of [
      () => pulsarEnElDialogo('Cancelar'),
      () => userEvent.keyboard('{Escape}'),
    ]) {
      await pulsar('Cerrar la sesión de Firefox en Linux');
      await cancelar();
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: 'Cerrar la sesión de Firefox en Linux' }),
        ).toHaveFocus(),
      );
    }
    expect(pedidos).toEqual([]);
  });

  it('si otra persona ya la había cerrado, la lista se pone al día sin dar error', async () => {
    simularBorrado('sesiones/:id', () => {
      sesiones = [ESTA];
      return fallarCon('NO_ENCONTRADO')();
    });
    pintarRutas('/configuracion');
    await pulsar('Cerrar la sesión de Firefox en Linux');

    await pulsarEnElDialogo('Cerrar la sesión');

    expect(await screen.findByText('Solo está abierta esta.')).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('sin conexión avisa, sigue en la lista y se puede repetir', async () => {
    simularBorrado('sesiones/:id', sinConexion);
    pintarRutas('/configuracion');
    await pulsar('Cerrar la sesión de Firefox en Linux');

    await pulsarEnElDialogo('Cerrar la sesión');

    expect(await within(dialogo()).findByRole('alert')).toHaveTextContent(/^No hay conexión/);
    await pulsarEnElDialogo('Cancelar');
    expect(await leerLista('Sesiones abiertas')).toHaveLength(2);
    await pulsar('Cerrar la sesión de Firefox en Linux');
    expect(within(dialogo()).queryByRole('alert')).toBeNull();
  });

  it('si después no se puede actualizar la lista, no desaparece', async () => {
    simularBorrado('sesiones/:id', () => {
      simularLista('sesiones', sinConexion);
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar('Cerrar la sesión de Firefox en Linux');

    await pulsarEnElDialogo('Cerrar la sesión');

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeVisible();
    expect(await leerLista('Sesiones abiertas')).toHaveLength(2);
  });

  it('cierra todas las demás', async () => {
    const pedidos = simularBorrado('sesiones');
    pintarRutas('/configuracion');
    await pulsar('Cerrar todas las demás');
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
    await pulsar('Cerrar todas las demás');

    await pulsarEnElDialogo('Cerrar todas las demás');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
  });
});

describe('olvidar un dispositivo', () => {
  it.each([
    [{ esEste: false }, [HARA_FALTA_TODO]],
    [
      { otrasSesiones: 1 },
      [
        HARA_FALTA_TODO,
        'Es el que estás usando: esta sesión sigue abierta.',
        'También se cerrará otra sesión abierta en ese dispositivo.',
      ],
    ],
  ])('dice lo que pasa y lo olvida (%j)', async (cambios, avisos) => {
    dispositivos = [{ ...ESTE_MOVIL, ...cambios }];
    const pedidos = simularBorrado('dispositivos/:id', () => {
      dispositivos = [];
      return responderVacio();
    });
    pintarRutas('/configuracion');
    await pulsar('Olvidar Safari en iPhone');
    expect(dialogo()).toHaveAccessibleName('¿Olvidar Safari en iPhone?');
    expect(leerAvisos()).toEqual(avisos);

    await pulsarEnElDialogo('Olvidar el dispositivo');

    expect(await screen.findByText(/No hay ninguno/)).toBeVisible();
    expect(pedidos).toEqual([`/api/acceso/dispositivos/${ESTE_MOVIL.id}`]);
  });
});

describe('en el móvil', () => {
  beforeEach(simularVentanaEstrecha);

  it('las preguntas llevan un título corto y dicen de qué dispositivo son', async () => {
    pintarRutas('/configuracion');

    await pulsar('Cerrar la sesión de Firefox en Linux');
    expect(dialogo()).toHaveAccessibleName('¿Cerrar la sesión?');
    expect(leerAvisos()).toEqual(['Firefox en Linux', HARA_FALTA_TODO]);
    await pulsarEnElDialogo('Cancelar');

    await pulsar('Cerrar todas las demás');
    expect(dialogo()).toHaveAccessibleName('¿Cerrar las demás?');
    await pulsarEnElDialogo('Cancelar');

    await pulsar('Olvidar Safari en iPhone');
    expect(dialogo()).toHaveAccessibleName('¿Olvidarlo?');
    expect(leerAvisos()[0]).toBe('Safari en iPhone');
  });
});

describe('salir', () => {
  it.each([responderVacio, fallarCon('SIN_SESION')])(
    'va a entrar sin dejar nada guardado, también si ya estaba cerrada',
    async (responder) => {
      simularEnvio('/salir', responder);
      const { enrutador, clienteDeConsultas } = pintarRutas('/configuracion');
      await lista('Sesiones abiertas');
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
