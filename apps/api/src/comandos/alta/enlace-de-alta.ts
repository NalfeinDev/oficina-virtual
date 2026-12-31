import type { Reloj } from '../../comun/fechas/reloj.js';
import type { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { EnlacesRepository } from '../../modulos/acceso/enlaces.repository.js';
import { EnlacesService } from '../../modulos/acceso/enlaces.service.js';
import type { DatosPropios } from '../../modulos/acceso/reglas/lleva-sus-datos.js';
import { UsuariasRepository } from '../../modulos/acceso/usuarias.repository.js';

export interface CuentaExistente {
  id: string;
  correo: string;
  estaActiva: boolean;
}

export async function leerCuentaExistente(
  prisma: PrismaService,
): Promise<CuentaExistente | undefined> {
  const fila = await new UsuariasRepository(prisma).buscarUnica();
  if (!fila) return undefined;
  return { id: fila.id, correo: fila.correo, estaActiva: fila.totpActivadoEn !== null };
}

export function crearEnlaceDeAlta(
  prisma: PrismaService,
  reloj: Reloj,
  datos: DatosPropios,
  cuenta: CuentaExistente | undefined,
): Promise<string> {
  const usuarias = new UsuariasRepository(prisma);
  const enlaces = new EnlacesService(new EnlacesRepository(prisma), reloj);

  return prisma.$transaction(
    async (transaccion) => {
      const actual = await usuarias.buscarUnica(transaccion);
      if (actual?.id !== cuenta?.id) throw new Error('La cuenta ha cambiado mientras tanto');
      const usuariaId = actual?.id ?? (await usuarias.crear(datos, transaccion));
      if (actual && !actual.totpActivadoEn) {
        await usuarias.corregirDatos(usuariaId, datos, transaccion);
      }
      return enlaces.crear(usuariaId, 'alta', transaccion);
    },
    { isolationLevel: 'Serializable' },
  );
}
