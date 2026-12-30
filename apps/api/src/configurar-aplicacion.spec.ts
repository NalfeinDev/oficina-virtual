import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  SerializeOptions,
} from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { esquemaErrorDeApi } from '@oficina/contratos/comun/error-de-api';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { crearAplicacion, ORIGEN } from '../pruebas/apoyo/crear-aplicacion.js';
import { Publica } from './comun/decoradores/publica.js';

const SECRETO = 'dato-que-no-puede-salir';
const TAMANO_MAXIMO = 32 * 1024;

const esquemaNota = z.strictObject({ texto: z.string().min(1, 'Escribe algo.') });
type Nota = z.infer<typeof esquemaNota>;

@Publica()
@Controller('ejemplo')
class ControladorDeEjemplo {
  @Post()
  @SerializeOptions({ schema: esquemaNota })
  guardar(@Body({ schema: esquemaNota }) nota: Nota): Nota {
    return nota;
  }

  @Post('vacio')
  @HttpCode(HttpStatus.NO_CONTENT)
  vacio(): void {}

  @Post('entrada-sin-esquema')
  @HttpCode(HttpStatus.NO_CONTENT)
  entradaSinEsquema(@Body() _nota: Nota): void {}

  @Get('salida-sin-esquema')
  salidaSinEsquema() {
    return { texto: SECRETO };
  }

  @Get('texto')
  @SerializeOptions({ schema: esquemaNota })
  texto() {
    return SECRETO;
  }

  @Get('nada')
  @SerializeOptions({ schema: esquemaNota })
  nada() {
    return null;
  }

  @Get('lista')
  @SerializeOptions({ schema: esquemaNota })
  lista() {
    return [{ texto: SECRETO }];
  }

  @Get('de-mas')
  @SerializeOptions({ schema: esquemaNota })
  deMas() {
    return { texto: 'bien', interno: SECRETO };
  }

  @Get('fallo')
  @SerializeOptions({ schema: esquemaNota })
  fallo(): never {
    throw Object.assign(new Error(`Key (correo)=(${SECRETO}) already exists`), { code: '23505' });
  }
}

describe('contratos, errores y registros', () => {
  let aplicacion: NestExpressApplication;
  let lineas: Record<string, unknown>[];

  beforeAll(async () => {
    ({ aplicacion, lineas } = await crearAplicacion({ controladores: [ControladorDeEjemplo] }));
  });

  beforeEach(() => {
    lineas.length = 0;
  });

  afterAll(() => aplicacion.close());

  const enviar = (cuerpo: string | object) =>
    request(aplicacion.getHttpServer())
      .post('/api/ejemplo')
      .set('Content-Type', 'application/json')
      .set('Origin', ORIGEN)
      .send(cuerpo);
  const leer = (ruta: string) => request(aplicacion.getHttpServer()).get(ruta);

  it('lo que cumple el contrato entra y sale', async () => {
    const respuesta = await enviar({ texto: 'hola' });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body).toEqual({ texto: 'hola' });
  });

  it('una respuesta vacía no necesita esquema', async () => {
    const respuesta = await request(aplicacion.getHttpServer())
      .post('/api/ejemplo/vacio')
      .set('Origin', ORIGEN);

    expect(respuesta.status).toBe(204);
  });

  it('un dato no válido responde 400 y señala el campo', async () => {
    const respuesta = await enviar({ texto: '' });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({
      codigo: 'DATOS_NO_VALIDOS',
      campos: { texto: ['Escribe algo.'] },
    });
  });

  it.each([{}, [], 'null', { texto: 'hola', usuariaId: 'otra' }])(
    'rechaza un cuerpo que se sale del contrato: %o',
    async (cuerpo) => {
      const respuesta = await enviar(cuerpo);

      expect(respuesta.status).toBe(400);
      expect(esquemaErrorDeApi.safeParse(respuesta.body).success).toBe(true);
    },
  );

  it('los avisos que no hemos escrito nosotros salen en español', async () => {
    const respuesta = await enviar({ texto: 7 });

    expect(respuesta.body.campos.texto[0]).toMatch(/^Entrada inválida/);
  });

  it('un cuerpo mal formado responde 400 y queda registrado', async () => {
    const respuesta = await enviar(`{"texto": "${SECRETO}`);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.codigo).toBe('PETICION_NO_VALIDA');
    expect(lineas).toMatchObject([{ metodo: 'POST', ruta: '(desconocida)', estado: 400 }]);
  });

  it('admite un cuerpo del tamaño máximo y rechaza uno mayor', async () => {
    const relleno = TAMANO_MAXIMO - JSON.stringify({ texto: '' }).length;

    expect((await enviar({ texto: 'a'.repeat(relleno) })).status).toBe(201);
    const respuesta = await enviar({ texto: 'a'.repeat(relleno + 1) });
    expect(respuesta.status).toBe(413);
    expect(respuesta.body.codigo).toBe('PETICION_DEMASIADO_GRANDE');
  });

  it.each(['/api/no-existe', `/api/${SECRETO}?correo=${SECRETO}`])(
    'una ruta que no existe responde 404 con el formato común: %s',
    async (ruta) => {
      const respuesta = await leer(ruta);

      expect(respuesta.status).toBe(404);
      expect(esquemaErrorDeApi.parse(respuesta.body).codigo).toBe('RUTA_NO_ENCONTRADA');
      expect(respuesta.text).not.toContain(SECRETO);
      expect(JSON.stringify(lineas)).not.toContain(SECRETO);
    },
  );

  it.each(['salida-sin-esquema', 'texto', 'nada', 'lista', 'de-mas', 'fallo'])(
    'si falla por dentro (%s) responde 500 sin contar nada',
    async (ruta) => {
      const respuesta = await leer(`/api/ejemplo/${ruta}`);

      expect(respuesta.status).toBe(500);
      expect(esquemaErrorDeApi.parse(respuesta.body)).toMatchObject({ codigo: 'ERROR_INTERNO' });
      expect(respuesta.text).not.toMatch(/dato|interno|correo|Error:/);
    },
  );

  it('una ruta que olvida el esquema de entrada no llega a ejecutarse', async () => {
    const respuesta = await request(aplicacion.getHttpServer())
      .post('/api/ejemplo/entrada-sin-esquema')
      .set('Origin', ORIGEN)
      .send({ texto: 'hola' });

    expect(respuesta.status).toBe(500);
  });

  it('el fallo queda en el registro con el identificador que ve ella, y sin datos', async () => {
    const respuesta = await leer(`/api/ejemplo/fallo?correo=${SECRETO}`);

    expect(lineas).toMatchObject([
      { err: { tipo: 'Error', codigo: '23505' }, msg: 'Error inesperado' },
      { metodo: 'GET', ruta: '/api/ejemplo/fallo', estado: 500, msg: 'Petición fallida' },
    ]);
    expect(lineas.map(({ peticionId }) => peticionId)).toEqual([
      respuesta.body.peticionId,
      respuesta.body.peticionId,
    ]);
    expect(JSON.stringify(lineas)).not.toContain(SECRETO);
  });

  it('cada petición deja una línea, solo con los campos previstos', async () => {
    await enviar({ texto: SECRETO }).set('Cookie', `c=${SECRETO}`).set('User-Agent', SECRETO);

    expect(lineas).toHaveLength(1);
    expect(Object.keys(lineas[0] ?? {}).toSorted()).toEqual(
      ['duracionEnMs', 'estado', 'level', 'metodo', 'msg', 'peticionId', 'ruta', 'time'].toSorted(),
    );
    expect(JSON.stringify(lineas)).not.toContain(SECRETO);
  });

  it('quien llama no puede elegir el identificador de la petición', async () => {
    const respuesta = await leer('/api/no-existe').set('X-Request-Id', SECRETO);

    expect(respuesta.body.peticionId).not.toBe(SECRETO);
  });
});
