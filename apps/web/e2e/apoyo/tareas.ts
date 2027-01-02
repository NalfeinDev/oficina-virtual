import {
  esquemaCambiosGuardados,
  esquemaTareas,
  type TareaGuardada,
} from '@oficina/contratos/tareas/tarea';

import { COOKIE_DE_SESION, type Cuenta } from './cuenta.js';
import { ejecutarEnLaBase } from './ordenes-sql.js';
import { URL_API, URL_WEB } from './puertos.js';

export const MIERCOLES = '2027-01-13';
export const TAREA_DE_LA_FICHA = '0f8fad5b-d9cb-469f-a165-70867728950e';
export const MEDIODIA = new Date(`${MIERCOLES}T11:00:00Z`);

export function inventarTarea(texto: string, datos: Partial<TareaGuardada> = {}): TareaGuardada {
  return {
    id: crypto.randomUUID(),
    version: 0,
    texto,
    descripcion: '',
    departamento: 'hogar',
    dia: MIERCOLES,
    apuntadaEl: MIERCOLES,
    ...datos,
  };
}

export function vaciarLasTareas(): Promise<void> {
  return ejecutarEnLaBase('DELETE FROM tareas');
}

export async function guardarTareas(cuenta: Cuenta, ...tareas: TareaGuardada[]): Promise<void> {
  const cuerpo = { guardar: tareas, quitar: [], soltar: [] };
  esquemaCambiosGuardados.parse(await pedir(cuenta, '/cambios', cuerpo));
}

export async function leerTareas(cuenta: Cuenta): Promise<TareaGuardada[]> {
  const respuesta = await pedir(cuenta, '?desde=2026-12-01&hasta=2027-12-01');
  return esquemaTareas.parse(respuesta).tareas;
}

async function pedir({ sesion }: Cuenta, ruta: string, cuerpo?: object): Promise<unknown> {
  const respuesta = await fetch(`${URL_API}/tareas${ruta}`, {
    method: cuerpo ? 'POST' : 'GET',
    headers: {
      origin: URL_WEB,
      'content-type': 'application/json',
      cookie: `${COOKIE_DE_SESION}=${sesion}`,
    },
    ...(cuerpo && { body: JSON.stringify(cuerpo) }),
  });
  if (!respuesta.ok) throw new Error(`/tareas${ruta} ha respondido ${respuesta.status}`);
  return respuesta.json();
}

export function guardarUnDiaCualquiera(cuenta: Cuenta): Promise<void> {
  return guardarTareas(
    cuenta,
    inventarTarea('Regar las plantas', { hora: '18:00', duracion: 30, id: TAREA_DE_LA_FICHA }),
    inventarTarea('Repasar el tema 3', { departamento: 'estudios', hechaEl: MIERCOLES }),
    inventarTarea('Yoga', {
      departamento: 'salud',
      dia: '2027-01-14',
      hora: '19:00',
      repeticion: 'semana',
      repiteDesde: '2027-01-14',
    }),
  );
}
