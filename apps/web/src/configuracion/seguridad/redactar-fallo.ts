import { redactarError } from '../../compartido/api/contar-fallos';
import { esFalloDeConexion } from '../../compartido/api/error-de-api';

const SIN_CONEXION =
  'No hay conexión con la oficina. Mira si tienes internet y vuelve a intentarlo.';

export function redactarFallo(error: unknown): string | undefined {
  if (!error) return undefined;
  return esFalloDeConexion(error) ? SIN_CONEXION : redactarError(error);
}
