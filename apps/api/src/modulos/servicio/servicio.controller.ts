import { Controller, Get, SerializeOptions } from '@nestjs/common';
import {
  esquemaEstadoServicio,
  type EstadoServicio,
} from '@oficina/contratos/servicio/estado-servicio';

@Controller('servicio')
export class ServicioController {
  @Get('estado')
  @SerializeOptions({ schema: esquemaEstadoServicio })
  consultarEstado(): EstadoServicio {
    return { estado: 'bien' };
  }
}
