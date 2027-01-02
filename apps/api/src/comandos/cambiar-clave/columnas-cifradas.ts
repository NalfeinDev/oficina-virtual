import type { DatoCifrado, LugarDelDato } from '../../infraestructura/cifrado/cifrar-campo.js';
import type { PrismaService } from '../../infraestructura/prisma/prisma.service.js';

const FILAS_POR_LOTE = 100;
const EN_ORDEN = { orderBy: { id: 'asc' }, take: FILAS_POR_LOTE } as const;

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
          ...EN_ORDEN,
          where: { totpCifrado: { not: null }, ...posterioresA(despuesDe) },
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
          ...EN_ORDEN,
          where: { totpCifrado: { not: null }, ...posterioresA(despuesDe) },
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
    {
      tabla: 'tareas',
      campo: 'texto_cifrado',
      leerLote: async (despuesDe) => {
        const filas = await prisma.tarea.findMany({
          ...EN_ORDEN,
          where: { textoCifrado: { not: null }, ...posterioresA(despuesDe) },
          select: { id: true, usuariaId: true, textoCifrado: true },
        });
        return filas.map(({ textoCifrado, ...fila }) => ({ ...fila, dato: textoCifrado }));
      },
      sustituir: (id, anterior, textoCifrado) =>
        prisma.tarea.updateMany({
          where: { id, textoCifrado: anterior },
          data: { textoCifrado },
        }),
    },
    {
      tabla: 'tareas',
      campo: 'descripcion_cifrada',
      leerLote: async (despuesDe) => {
        const filas = await prisma.tarea.findMany({
          ...EN_ORDEN,
          where: { descripcionCifrada: { not: null }, ...posterioresA(despuesDe) },
          select: { id: true, usuariaId: true, descripcionCifrada: true },
        });
        return filas.map(({ descripcionCifrada, ...fila }) => ({
          ...fila,
          dato: descripcionCifrada,
        }));
      },
      sustituir: (id, anterior, descripcionCifrada) =>
        prisma.tarea.updateMany({
          where: { id, descripcionCifrada: anterior },
          data: { descripcionCifrada },
        }),
    },
    {
      tabla: 'palabras_aprendidas',
      campo: 'palabras_cifradas',
      leerLote: async (despuesDe) => {
        const filas = await prisma.palabrasAprendidas.findMany({
          orderBy: { usuariaId: 'asc' },
          take: FILAS_POR_LOTE,
          ...(despuesDe && { where: { usuariaId: { gt: despuesDe } } }),
          select: { usuariaId: true, palabrasCifradas: true },
        });
        return filas.map(({ usuariaId, palabrasCifradas }) => ({
          id: usuariaId,
          usuariaId,
          dato: palabrasCifradas,
        }));
      },
      sustituir: (usuariaId, anterior, palabrasCifradas) =>
        prisma.palabrasAprendidas.updateMany({
          where: { usuariaId, palabrasCifradas: anterior },
          data: { palabrasCifradas },
        }),
    },
  ];
}

function posterioresA(id: string | undefined) {
  return id ? { id: { gt: id } } : {};
}
