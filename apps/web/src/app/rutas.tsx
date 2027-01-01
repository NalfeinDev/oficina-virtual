import type { RouteObject } from 'react-router';

import { PaginaAlta } from '../acceso/alta/PaginaAlta';
import { PaginaCodigoUsado } from '../acceso/entrar/PaginaCodigoUsado';
import { PaginaEntrar } from '../acceso/entrar/PaginaEntrar';
import { PaginaContrasenaOlvidada } from '../acceso/olvidada/PaginaContrasenaOlvidada';
import { PaginaRestablecer } from '../acceso/restablecer/PaginaRestablecer';
import { cargarAparte } from '../compartido/trozos/cargar-aparte';
import { ConIdentificacion } from '../configuracion/identificacion/ConIdentificacion';
import { AbriendoLaOficina } from './AbriendoLaOficina';
import { ConSesion } from './ConSesion';
import { ErrorInesperado } from './ErrorInesperado';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';

const PaginaOficina = cargarAparte(async () => (await import('./PaginaOficina')).PaginaOficina);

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
      { path: '/entrar', Component: PaginaEntrar },
      { path: '/alta', Component: PaginaAlta },
      { path: '/contrasena-olvidada', Component: PaginaContrasenaOlvidada },
      { path: '/restablecer', Component: PaginaRestablecer },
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
              { path: 'codigos', Component: PaginaCrearCodigos },
            ],
          },
          { path: '/codigo-usado', Component: PaginaCodigoUsado },
          { path: '/:departamento?', Component: PaginaOficina },
        ],
      },
      { path: '*', Component: PaginaQueNoExiste },
    ],
  },
];
