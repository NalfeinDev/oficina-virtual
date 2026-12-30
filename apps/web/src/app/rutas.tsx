import type { RouteObject } from 'react-router';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';
import { DireccionDesconocida } from './DireccionDesconocida';

export const rutas: RouteObject[] = [
  {
    path: '/:departamento?',
    lazy: async () => {
      const { PaginaOficina } = await import('./PaginaOficina');
      return { Component: PaginaOficina };
    },
    HydrateFallback: () => <output className="block p-8">Abriendo la oficina…</output>,
  },
  { path: '/estado', Component: PaginaEstado },
  { path: '*', Component: DireccionDesconocida },
];
