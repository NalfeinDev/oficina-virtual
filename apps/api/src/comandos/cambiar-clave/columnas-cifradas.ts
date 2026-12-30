import type { DatoCifrado, LugarDelDato } from '../../infraestructura/cifrado/cifrar-campo.js';
import type { PrismaService } from '../../infraestructura/prisma/prisma.service.js';

const FILAS_POR_LOTE = 100;

export interface FilaCifrada {
  id: string;
  usuariaId: string;
  dato: DatoCifrado | null;
}

export interface ColumnaCifrada extends Pick<LugarDelDato, 'tabla' | 'campo'> {
  leerLote: (despuesDe?: string) => Promise<FilaCifrada[]>;
  sustituir: (id: string, anterior: DatoCifrado, nuevo: DatoCifrado) => Promise<{ count: number }>;
}

export function listarColumnasCifradas(prisma: PrismaService): ColumnaCifrada[] {
  return [
    {
      tabla: 'usuarias',
      campo: 'totp_cifrado',
      leerLote: async (despuesDe) => {
        const filas = await prisma.usuaria.findMany({
          ...lotePosteriorA(despuesDe),
          select: { id: true, totpCifrado: true },
        });
        return filas.map(({ id, totpCifrado }) => ({ id, usuariaId: id, dato: totpCifrado }));
      },
      sustituir: (id, anterior, totpCifrado) =>
        prisma.usuaria.updateMany({
          where: { id, totpCifrado: anterior },
          data: { totpCifrado },
        }),
    },
    {
      tabla: 'accesos_pendientes',
      campo: 'totp_cifrado',
      leerLote: async (despuesDe) => {
        const filas = await prisma.accesoPendiente.findMany({
          ...lotePosteriorA(despuesDe),
          select: { id: true, usuariaId: true, totpCifrado: true },
        });
        return filas.map(({ id, usuariaId, totpCifrado }) => ({
          id,
          usuariaId,
          dato: totpCifrado,
        }));
      },
      sustituir: (id, anterior, totpCifrado) =>
        prisma.accesoPendiente.updateMany({
          where: { id, totpCifrado: anterior },
          data: { totpCifrado },
        }),
    },
  ];
}

function lotePosteriorA(id: string | undefined) {
  return {
    where: { totpCifrado: { not: null }, ...(id && { id: { gt: id } }) },
    orderBy: { id: 'asc' },
    take: FILAS_POR_LOTE,
  } as const;
}
