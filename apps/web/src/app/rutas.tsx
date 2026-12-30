import type { RouteObject } from 'react-router';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';
import { ErrorInesperado } from './ErrorInesperado';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';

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
    children: [
      {
        path: '/:departamento?',
        lazy: async () => {
          const { PaginaOficina } = await import('./PaginaOficina');
          return { Component: PaginaOficina };
        },
        HydrateFallback: () => <output className="block p-8">Abriendo la oficina…</output>,
      },
      { path: '/estado', Component: PaginaEstado },
      ...RUTAS_DE_DESARROLLO,
      { path: '*', Component: PaginaQueNoExiste },
    ],
  },
];
