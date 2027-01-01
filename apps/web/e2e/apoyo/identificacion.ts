import { ejecutarEnLaBase } from './ordenes-sql.js';

export function dejarDeEstarIdentificada(): Promise<void> {
  return ejecutarEnLaBase('UPDATE sesiones SET verificada_en = NULL');
}
