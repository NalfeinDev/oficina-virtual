import { type Aprendido, esquemaAprendido } from '@oficina/contratos/tareas/aprendido';
import {
  type CambiosDeTareas,
  type CambiosGuardados,
  esquemaCambiosGuardados,
  esquemaTareas,
  type RangoDeTareas,
  type Tareas,
} from '@oficina/contratos/tareas/tarea';

import { enviar, pedir } from '../../compartido/api/cliente';

export function pedirTareas({ desde, hasta }: RangoDeTareas, signal: AbortSignal): Promise<Tareas> {
  return pedir(`/tareas?desde=${desde}&hasta=${hasta}`, { esquema: esquemaTareas, signal });
}

export function guardarCambios(cuerpo: CambiosDeTareas): Promise<CambiosGuardados> {
  return pedir('/tareas/cambios', { metodo: 'POST', cuerpo, esquema: esquemaCambiosGuardados });
}

export function pedirLoAprendido(signal: AbortSignal): Promise<Aprendido> {
  return pedir('/tareas/aprendido', { esquema: esquemaAprendido, signal });
}

export function aprenderPalabras(palabras: Aprendido['palabras']): Promise<void> {
  return enviar('/tareas/aprendido', { metodo: 'PUT', cuerpo: { palabras } });
}

export function olvidarLoAprendido(): Promise<void> {
  return enviar('/tareas/aprendido', { metodo: 'DELETE' });
}
