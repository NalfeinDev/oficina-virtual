import { tieneCodigo } from './error-de-api';

type Recuperar = () => Promise<boolean>;

const SIN_NADIE_DENTRO: Recuperar = async () => false;

let recuperar = SIN_NADIE_DENTRO;

export function vigilarLaSesion(nueva: Recuperar): () => void {
  recuperar = nueva;
  return () => {
    if (recuperar === nueva) recuperar = SIN_NADIE_DENTRO;
  };
}

export function faltaLaSesion(error: unknown): boolean {
  return tieneCodigo(error, 'SIN_SESION') || tieneCodigo(error, 'SESION_CERRADA');
}

export async function seHaRecuperadoLaSesion(error: unknown): Promise<boolean> {
  return faltaLaSesion(error) && recuperar();
}
