import { esquemaAcceso, esquemaAccesos } from '@oficina/contratos/acceso/accesos-abiertos';

import { enviar, pedir } from '../../../compartido/api/cliente';
import { tieneCodigo } from '../../../compartido/api/error-de-api';
import type { Acceso, Accesos } from './accesos';
import type { Pregunta } from './preguntas';

export function pedirAccesos(pagina: number, signal: AbortSignal): Promise<Accesos> {
  return pedir(`/acceso/accesos?pagina=${pagina}`, { esquema: esquemaAccesos, signal });
}

export async function pedirAcceso(id: string, signal: AbortSignal): Promise<Acceso | null> {
  try {
    return await pedir(`/acceso/accesos/${encodeURIComponent(id)}`, {
      esquema: esquemaAcceso,
      signal,
    });
  } catch (error) {
    if (tieneCodigo(error, 'NO_ENCONTRADO') || tieneCodigo(error, 'DATOS_NO_VALIDOS')) return null;
    throw error;
  }
}

export async function cumplir({ que, acceso }: Pregunta): Promise<void> {
  if (que === 'cerrarLosDemas') return enviar('/acceso/sesiones', { metodo: 'DELETE' });
  if (que === 'cerrar') return quitar(`/acceso/sesiones/${acceso.id}`);
  return quitar(`/acceso/dispositivos/${acceso.confianza?.id}`);
}

async function quitar(ruta: `/${string}`): Promise<void> {
  try {
    await enviar(ruta, { metodo: 'DELETE' });
  } catch (error) {
    if (!tieneCodigo(error, 'NO_ENCONTRADO')) throw error;
  }
}
