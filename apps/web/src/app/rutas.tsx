import { lazy } from 'react';
import type { RouteObject } from 'react-router';

import { PaginaAlta } from '../acceso/alta/PaginaAlta';
import { PaginaEntrar } from '../acceso/entrar/PaginaEntrar';
import { PaginaContrasenaOlvidada } from '../acceso/olvidada/PaginaContrasenaOlvidada';
import { PaginaRestablecer } from '../acceso/restablecer/PaginaRestablecer';
import { ConIdentificacion } from '../configuracion/identificacion/ConIdentificacion';
import { AbriendoLaOficina } from './AbriendoLaOficina';
import { ConSesion } from './ConSesion';
import { ErrorInesperado } from './ErrorInesperado';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';

const PaginaOficina = lazy(async () => {
  const { PaginaOficina: Pagina } = await import('./PaginaOficina');
  return { default: Pagina };
});

const PaginaConfiguracion = lazy(async () => {
  const { PaginaConfiguracion: Pagina } = await import('../configuracion/PaginaConfiguracion');
  return { default: Pagina };
});

const PaginaCambiarContrasena = lazy(async () => {
  const { PaginaCambiarContrasena: Pagina } =
    await import('../configuracion/seguridad/contrasena/PaginaCambiarContrasena');
  return { default: Pagina };
});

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
            ],
          },
          { path: '/:departamento?', Component: PaginaOficina },
        ],
      },
      { path: '*', Component: PaginaQueNoExiste },
    ],
  },
];
