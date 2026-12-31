import { Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { type DatosPropios, llevaSusDatos } from './reglas/lleva-sus-datos.js';

@Injectable()
export class ContrasenaNuevaService {
  constructor(private readonly filtradas: ContrasenasFiltradasService) {}

  async exigirQueSeaSegura(contrasena: string, datos: DatosPropios): Promise<void> {
    if (llevaSusDatos(contrasena, datos)) {
      throw rechazar('No uses tu nombre ni tu correo: es lo primero que se prueba.');
    }
    if (await this.filtradas.estaFiltrada(contrasena)) {
      throw rechazar('Esta contraseña ya se ha filtrado en otros sitios. Elige otra.');
    }
  }
}

function rechazar(motivo: string): ErrorDeDominio {
  return new ErrorDeDominio('DATOS_NO_VALIDOS', { campos: { contrasena: [motivo] } });
}
