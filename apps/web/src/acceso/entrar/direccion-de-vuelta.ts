import { esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';

const PARAMETRO = 'volver';
const OFICINA = '/';

export function leerDireccionDeVuelta(parametros: URLSearchParams): string {
  const destino = parametros.get(PARAMETRO) ?? '';
  if (!destino.startsWith('/')) return OFICINA;
  const departamento = esquemaDepartamento.safeParse(destino.slice(1)).data;
  return departamento ? `/${departamento}` : OFICINA;
}

export function escribirDireccionDeVuelta(direccion: string): string {
  return direccion === OFICINA ? '' : `?${new URLSearchParams({ [PARAMETRO]: direccion })}`;
}
