import {
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { expect, it } from 'vitest';

import { clasificarError } from './clasificar-error.js';
import { ErrorDeDominio } from './error-de-dominio.js';

const conEstado = (statusCode: unknown) => Object.assign(new Error('detalle'), { statusCode });

it.each([
  ['un error del dominio', new ErrorDeDominio('DATOS_NO_VALIDOS'), 'DATOS_NO_VALIDOS'],
  ['una ruta que no existe', new NotFoundException(), 'RUTA_NO_ENCONTRADA'],
  ['un cuerpo mal formado', conEstado(400), 'PETICION_NO_VALIDA'],
  ['un cuerpo demasiado grande', conEstado(413), 'PETICION_DEMASIADO_GRANDE'],
  ['demasiadas peticiones', conEstado(429), 'DEMASIADAS_PETICIONES'],
  ['un rechazo sin código propio', new ForbiddenException(), 'PETICION_NO_VALIDA'],
  ['el último estado de la petición', conEstado(499), 'PETICION_NO_VALIDA'],
  ['el primer estado del servidor', conEstado(500), 'ERROR_INTERNO'],
  ['un fallo de Nest', new InternalServerErrorException(), 'ERROR_INTERNO'],
  ['un estado que no es de error', conEstado(200), 'ERROR_INTERNO'],
  ['un estado que no es un número', conEstado('400'), 'ERROR_INTERNO'],
  ['un error cualquiera', new Error('detalle'), 'ERROR_INTERNO'],
  ['algo que no es un error', 'detalle', 'ERROR_INTERNO'],
])('%s', (_caso, error, codigo) => {
  expect(clasificarError(error)).toBe(codigo);
});
