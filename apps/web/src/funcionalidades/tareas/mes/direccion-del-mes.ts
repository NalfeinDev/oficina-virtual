import {
  type Departamento,
  esquemaDepartamento,
} from '@oficina/contratos/departamentos/departamento';
import { z } from 'zod';

export const RUTA_DEL_MES = '/calendario';

const PARAMETROS = { dia: 'dia', desde: 'desde' } as const;

export function escribirDireccionDelMes(dia: string, desde: Departamento): string {
  const parametros = { [PARAMETROS.desde]: desde, [PARAMETROS.dia]: dia };
  return `${RUTA_DEL_MES}?${new URLSearchParams(parametros)}`;
}

export function leerDireccionDelMes(parametros: URLSearchParams, hoy: string) {
  const dia = z.iso.date().safeParse(parametros.get(PARAMETROS.dia));
  const desde = esquemaDepartamento.safeParse(parametros.get(PARAMETROS.desde));
  return { dia: dia.data ?? hoy, desde: desde.data ?? 'coordinacion' };
}
