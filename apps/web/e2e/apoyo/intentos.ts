import { ejecutarEnLaBase } from './ordenes-sql.js';

export function olvidarIntentos(): Promise<void> {
  return ejecutarEnLaBase('DELETE FROM intentos_acceso');
}
