import type { RouteObject } from 'react-router';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';

export const rutas: RouteObject[] = [
  {
    path: '/',
    lazy: async () => {
      const { PaginaOficina } = await import('./PaginaOficina');
      return { Component: PaginaOficina };
    },
    HydrateFallback: () => <output className="block p-8">Abriendo la oficina…</output>,
  },
  { path: '/estado', Component: PaginaEstado },
];
