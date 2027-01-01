import { randomBytes, randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { Secret } from 'otpauth';

import { ENTORNO } from '../../src/configuracion/configuracion.module.js';
import type { Entorno } from '../../src/configuracion/entorno.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { ContrasenasService } from '../../src/modulos/acceso/contrasenas.service.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import {
  guardarSecretoTotp,
  lugarEnLaCuenta,
} from '../../src/modulos/acceso/reglas/secreto-totp.js';

export const CONTRASENA = 'cuatro patos en bicicleta';

export interface UsuariaDePruebas {
  id: string;
  correo: string;
  secreto: string;
}

export async function crearUsuaria(aplicacion: INestApplication): Promise<UsuariaDePruebas> {
  const { CLAVES_DE_CIFRADO } = aplicacion.get<Entorno>(ENTORNO, { strict: false });
  const guardada = await aplicacion
    .get(ContrasenasService, { strict: false })
    .crear(CONTRASENA, { ip: '127.0.0.1', cola: 'reconocidos' });
  const usuaria = {
    id: randomUUID(),
    correo: `${randomBytes(8).toString('hex')}@ejemplo.test`,
    secreto: new Secret({ size: 20 }).base32,
  };
  await aplicacion.get(PrismaService, { strict: false }).usuaria.create({
    data: {
      id: usuaria.id,
      correo: usuaria.correo,
      nombre: 'Vera',
      ...guardada,
      totpCifrado: guardarSecretoTotp(
        lugarEnLaCuenta(usuaria.id),
        usuaria.secreto,
        CLAVES_DE_CIFRADO,
      ),
      totpActivadoEn: new Date('2026-01-01T00:00:00Z'),
    },
    select: { id: true },
  });
  return usuaria;
}

export function codigoDe({ secreto }: UsuariaDePruebas, momento: Date): string {
  return crearTotp(secreto).generate({ timestamp: momento.getTime() });
}

export function otroCodigo(codigo: string): string {
  const siguiente = (Number(codigo) + 1) % 1_000_000;
  return String(siguiente).padStart(6, '0');
}
