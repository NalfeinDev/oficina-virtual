import {
  esquemaEstadoServicio,
  type EstadoServicio,
} from '@oficina/contratos/servicio/estado-servicio';

import { pedir } from '../../compartido/api/cliente';

export function pedirEstadoServicio(signal: AbortSignal): Promise<EstadoServicio> {
  return pedir('/servicio/estado', { esquema: esquemaEstadoServicio, signal });
}
