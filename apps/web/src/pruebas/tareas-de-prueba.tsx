import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { crearClienteDeConsultas } from '../compartido/api/cliente-de-consultas';
import { crearTarea } from '../funcionalidades/tareas/datos/cambios';
import { AvisoDeGuardado } from '../funcionalidades/tareas/guardar/AvisoDeGuardado';
import { GUARDADAS } from '../funcionalidades/tareas/guardar/guardadas.consultas';
import { PaginaDelMes } from '../funcionalidades/tareas/mes/PaginaDelMes';
import { PanelDeTareas } from '../funcionalidades/tareas/PanelDeTareas';
import type { Tarea } from '../funcionalidades/tareas/tarea';
import { oficinaSimulada } from './tareas-simuladas';

export const HOY = '2027-01-02';
export const MEDIODIA = new Date(`${HOY}T11:00:00Z`);

export const crear = (texto: string, datos: Partial<Tarea> = {}): Tarea => ({
  ...crearTarea({
    texto,
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  }),
  version: 1,
  ...datos,
});

interface PropiedadesConTareas {
  tareas?: Tarea[];
  children: ReactNode;
}

export function ConTareas({ tareas = [], children }: PropiedadesConTareas) {
  const [cliente] = useState(() => {
    const nuevo = crearClienteDeConsultas();
    oficinaSimulada.guardadas = { tareas, diasBorrados: [] };
    nuevo.setQueryData(GUARDADAS.queryKey, oficinaSimulada.guardadas);
    return nuevo;
  });
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}

interface DondeSePintan {
  departamento?: Departamento;
  direccion?: string;
}

export function pintarTareas(
  tareas: Tarea[],
  { departamento = 'coordinacion', direccion = '/' }: DondeSePintan = {},
) {
  const router = createMemoryRouter(
    [
      { path: '/calendario', Component: PaginaDelMes },
      { path: '*', element: <PanelDeTareas departamento={departamento} /> },
    ],
    { initialEntries: [direccion] },
  );
  render(
    <ConTareas tareas={tareas}>
      <RouterProvider router={router} />
      <AvisoDeGuardado />
    </ConTareas>,
  );
  return { usuaria: userEvent.setup(), router };
}

export const buscarCajita = () => screen.queryByLabelText('Lo que acabas de cambiar');
export const enLaCajita = () => within(screen.getByLabelText('Lo que acabas de cambiar'));
