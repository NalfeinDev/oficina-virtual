import type { Codigo } from '@oficina/contratos/acceso/codigo';
import {
  type Entrar,
  esquemaResultadoDeEntrar,
  type ResultadoDeEntrar,
} from '@oficina/contratos/acceso/entrar';

import { enviar, pedir } from '../compartido/api/cliente';

export function enviarContrasena(cuerpo: Entrar): Promise<ResultadoDeEntrar> {
  return pedir('/acceso/entrar', { metodo: 'POST', cuerpo, esquema: esquemaResultadoDeEntrar });
}

export function enviarCodigo(cuerpo: Codigo): Promise<void> {
  return enviar('/acceso/codigo', { metodo: 'POST', cuerpo });
}
