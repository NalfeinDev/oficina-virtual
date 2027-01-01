import type { Identificarse } from '@oficina/contratos/acceso/cuenta';

import { enviar } from '../../compartido/api/cliente';

export function identificarse(cuerpo: Identificarse): Promise<void> {
  return enviar('/acceso/identificar-de-nuevo', { metodo: 'POST', cuerpo });
}
