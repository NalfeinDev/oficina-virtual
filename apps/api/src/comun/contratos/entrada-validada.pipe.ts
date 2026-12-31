import { type ArgumentMetadata, Injectable, StandardSchemaValidationPipe } from '@nestjs/common';

import { ErrorDeDominio } from '../errores/error-de-dominio.js';
import { agruparPorCampo } from './agrupar-por-campo.js';

@Injectable()
export class EntradaValidadaPipe extends StandardSchemaValidationPipe {
  constructor() {
    super({
      exceptionFactory: (problemas) =>
        new ErrorDeDominio('DATOS_NO_VALIDOS', { campos: agruparPorCampo(problemas) }),
    });
  }

  override async transform<T>(valor: T, metadatos: ArgumentMetadata): Promise<T> {
    const vieneDeLaPeticion = metadatos.type !== 'custom';
    if (vieneDeLaPeticion && !metadatos.schema) {
      throw new Error(`Entrada sin esquema: ${metadatos.type}`);
    }
    return super.transform(valor, metadatos);
  }
}
