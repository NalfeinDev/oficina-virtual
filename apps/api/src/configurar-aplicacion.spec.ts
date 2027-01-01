import { Controller, Get, SerializeOptions } from '@nestjs/common';
import request from 'supertest';
import { expect, it } from 'vitest';
import { z } from 'zod';

import { Origen, type OrigenDeLaPeticion } from './comun/decoradores/origen-de-la-peticion.js';
import { Publica } from './comun/decoradores/publica.js';
import { crearAplicacion } from '../pruebas/apoyo/crear-aplicacion.js';

@Publica()
@Controller('origen')
class ControladorDeOrigen {
  @Get()
  @SerializeOptions({ schema: z.object({ ip: z.string() }) })
  decirLaIp(@Origen() { ip }: OrigenDeLaPeticion) {
    return { ip };
  }
}

it.each([
  ['la de quien llama, si no se finge ninguna', undefined, '127.0.0.1'],
  ['la de prueba, si está puesta', '81.2.69.142', '81.2.69.142'],
])('la IP es %s', async (_caso, IP_DE_PRUEBA, esperada) => {
  const { aplicacion } = await crearAplicacion({
    controladores: [ControladorDeOrigen],
    entorno: { IP_DE_PRUEBA },
  });

  const { text } = await request(aplicacion.getHttpServer()).get('/api/origen');

  expect(text).toContain(esperada);
  await aplicacion.close();
});
