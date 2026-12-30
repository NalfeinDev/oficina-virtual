import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  SerializeOptions,
} from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { z } from 'zod';

import { crearAplicacion } from '../apoyo/crear-aplicacion.js';
import { buscarFallosDelContrato, listarRutas } from '../apoyo/rutas.js';

const cerrado = z.strictObject({ titulo: z.string() });
const abierto = z.object({ titulo: z.string() });

@Controller('descuidado')
class ControladorDescuidado {
  @Post('bien')
  @SerializeOptions({ schema: cerrado })
  bien(@Body({ schema: cerrado }) datos: z.infer<typeof cerrado>) {
    return datos;
  }

  @Post('vacio')
  @HttpCode(HttpStatus.NO_CONTENT)
  vacio(): void {}

  @Get('sin-salida')
  sinSalida() {
    return { dato: 'interno' };
  }

  @Post('sin-entrada')
  @SerializeOptions({ schema: cerrado })
  sinEntrada(@Body() datos: unknown) {
    return datos;
  }

  @Get('abierta')
  @SerializeOptions({ schema: cerrado })
  abierta(@Query({ schema: abierto }) datos: unknown) {
    return datos;
  }

  @Get('suelta/:id')
  @SerializeOptions({ schema: cerrado })
  suelta(@Param('id') id: string) {
    return { titulo: id };
  }
}

let aplicacion: NestExpressApplication;

beforeAll(async () => {
  ({ aplicacion } = await crearAplicacion({ controladores: [ControladorDescuidado] }));
});

afterAll(() => aplicacion.close());

it('todas las rutas de la API cierran lo que reciben y lo que devuelven', () => {
  const propias = listarRutas(aplicacion).filter(
    ({ controlador }) => controlador !== ControladorDescuidado,
  );

  expect(propias.map(({ nombre }) => nombre)).toContain('GET /servicio/estado');
  expect(propias.filter((ruta) => buscarFallosDelContrato(ruta).length > 0)).toEqual([]);
});

it('la comprobación anterior descubre las rutas descuidadas', () => {
  const descuidadas = listarRutas(aplicacion)
    .filter(({ controlador }) => controlador === ControladorDescuidado)
    .map((ruta) => [ruta.nombre, buscarFallosDelContrato(ruta)]);

  expect(Object.fromEntries(descuidadas)).toEqual({
    'POST /descuidado/bien': [],
    'POST /descuidado/vacio': [],
    'GET /descuidado/sin-salida': ['salida sin esquema'],
    'POST /descuidado/sin-entrada': ['entrada sin cerrar'],
    'GET /descuidado/abierta': ['entrada sin cerrar'],
    'GET /descuidado/suelta/:id': ['entrada sin cerrar'],
  });
});
