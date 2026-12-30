import { Controller, Get, SerializeOptions } from '@nestjs/common';
import {
  esquemaEstadoServicio,
  type EstadoServicio,
} from '@oficina/contratos/servicio/estado-servicio';

import { Publica } from '../../comun/decoradores/publica.js';

@Controller('servicio')
export class ServicioController {
  @Publica()
  @Get('estado')
  @SerializeOptions({ schema: esquemaEstadoServicio })
  consultarEstado(): EstadoServicio {
    return { estado: 'bien' };
  }
}
