import { randomBytes } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';

import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { ContrasenasService } from '../../src/modulos/acceso/contrasenas.service.js';

export const CONTRASENA = 'cuatro patos en bicicleta';

export interface UsuariaDePruebas {
  id: string;
  correo: string;
}

export async function crearUsuaria(aplicacion: INestApplication): Promise<UsuariaDePruebas> {
  const guardada = await aplicacion.get(ContrasenasService, { strict: false }).crear(CONTRASENA);
  const correo = `${randomBytes(8).toString('hex')}@ejemplo.test`;
  const { id } = await aplicacion.get(PrismaService, { strict: false }).usuaria.create({
    data: {
      correo,
      nombre: 'Vera',
      ...guardada,
      totpCifrado: Uint8Array.of(1),
      totpActivadoEn: new Date('2026-01-01T00:00:00Z'),
    },
    select: { id: true },
  });
  return { id, correo };
}
