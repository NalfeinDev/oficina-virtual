import { Body, Controller, HttpCode, HttpStatus, Post, SerializeOptions } from '@nestjs/common';
import {
  type Entrar,
  esquemaEntrar,
  esquemaResultadoDeEntrar,
  type ResultadoDeEntrar,
} from '@oficina/contratos/acceso/entrar';

import { Origen, type OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Publica } from '../../comun/decoradores/publica.js';
import { LimiteEstricto } from '../../comun/guards/limite-de-peticiones.js';
import { EntrarService } from './entrar.service.js';

@Controller('acceso')
export class AccesoController {
  constructor(private readonly acceso: EntrarService) {}

  @Publica()
  @LimiteEstricto()
  @Post('entrar')
  @HttpCode(HttpStatus.OK)
  @SerializeOptions({ schema: esquemaResultadoDeEntrar })
  entrar(
    @Body({ schema: esquemaEntrar }) datos: Entrar,
    @Origen() origen: OrigenDeLaPeticion,
  ): Promise<ResultadoDeEntrar> {
    return this.acceso.entrar(datos, origen);
  }
}
