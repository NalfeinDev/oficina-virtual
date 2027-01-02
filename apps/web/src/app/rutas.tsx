import type { RouteObject } from 'react-router';

import { cargarAparte } from '../compartido/trozos/cargar-aparte';
import { PaginaDelMesConEsqueleto } from '../funcionalidades/tareas/aparte';
import { AbriendoLaOficina } from './AbriendoLaOficina';
import { ConSesion } from './ConSesion';
import { EntradaALaOficina } from './EntradaALaOficina';
import { ErrorInesperado } from './ErrorInesperado';
import { importarLaOficina } from './importar-la-oficina';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';
import { SinSesion } from './SinSesion';

const PaginaOficina = cargarAparte(importarLaOficina);

const PaginaAlta = cargarAparte(async () => (await import('../acceso/alta/PaginaAlta')).PaginaAlta);

const PaginaCodigoUsado = cargarAparte(
  async () => (await import('../acceso/entrar/PaginaCodigoUsado')).PaginaCodigoUsado,
);

const PaginaContrasenaOlvidada = cargarAparte(
  async () =>
    (await import('../acceso/olvidada/PaginaContrasenaOlvidada')).PaginaContrasenaOlvidada,
);

const PaginaRestablecer = cargarAparte(
  async () => (await import('../acceso/restablecer/PaginaRestablecer')).PaginaRestablecer,
);

const PaginaSesionCaducada = cargarAparte(
  async () => (await import('../acceso/caducada/PaginaSesionCaducada')).PaginaSesionCaducada,
);

const ConIdentificacion = cargarAparte(
  async () => (await import('../configuracion/identificacion/ConIdentificacion')).ConIdentificacion,
);

const PaginaConfiguracion = cargarAparte(
  async () => (await import('../configuracion/PaginaConfiguracion')).PaginaConfiguracion,
);

const PaginaCambiarContrasena = cargarAparte(
  async () =>
    (await import('../configuracion/seguridad/contrasena/PaginaCambiarContrasena'))
      .PaginaCambiarContrasena,
);

const PaginaCambiarDeMovil = cargarAparte(
  async () =>
    (await import('../configuracion/seguridad/movil/PaginaCambiarDeMovil')).PaginaCambiarDeMovil,
);

const PaginaCrearCodigos = cargarAparte(
  async () =>
    (await import('../configuracion/seguridad/codigos/PaginaCrearCodigos')).PaginaCrearCodigos,
);

const PaginaDeUnAcceso = cargarAparte(
  async () =>
    (await import('../configuracion/seguridad/accesos/PaginaDeUnAcceso')).PaginaDeUnAcceso,
);

const RUTAS_DE_DESARROLLO: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/errores/:fallo?',
        lazy: async () => {
          const { GaleriaDeErrores } = await import('./GaleriaDeErrores');
          return { Component: GaleriaDeErrores };
        },
      },
    ]
  : [];

export const rutas: RouteObject[] = [
  {
    ErrorBoundary: ErrorInesperado,
    HydrateFallback: AbriendoLaOficina,
    children: [
      {
        Component: SinSesion,
        children: [
          { path: '/entrar', Component: EntradaALaOficina },
          { path: '/sesion-caducada', Component: PaginaSesionCaducada },
          { path: '/alta', Component: PaginaAlta },
          { path: '/contrasena-olvidada', Component: PaginaContrasenaOlvidada },
          { path: '/restablecer', Component: PaginaRestablecer },
        ],
      },
      ...RUTAS_DE_DESARROLLO,
      {
        Component: ConSesion,
        children: [
          {
            path: '/configuracion',
            Component: ConIdentificacion,
            children: [
              { index: true, Component: PaginaConfiguracion },
              { path: 'contrasena', Component: PaginaCambiarContrasena },
              { path: 'movil', Component: PaginaCambiarDeMovil },
              { path: 'accesos/:id', Component: PaginaDeUnAcceso },
              { path: 'codigos', Component: PaginaCrearCodigos },
            ],
          },
          { path: '/codigo-usado', Component: PaginaCodigoUsado },
          { path: '/calendario', Component: PaginaDelMesConEsqueleto },
          { path: '/:departamento?', Component: PaginaOficina },
        ],
      },
      { path: '*', Component: PaginaQueNoExiste },
    ],
  },
];
