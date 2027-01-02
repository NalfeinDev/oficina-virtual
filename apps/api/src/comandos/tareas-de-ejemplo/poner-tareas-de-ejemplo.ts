import { leerDia } from '@oficina/contratos/comun/dias';

import { Reloj } from '../../comun/fechas/reloj.js';
import { leerEntorno } from '../../configuracion/entorno.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { GuardarTareasService } from '../../modulos/tareas/guardar-tareas.service.js';
import { TareasRepository } from '../../modulos/tareas/tareas.repository.js';
import { crearTareasInventadas } from './tareas-inventadas.js';

export async function ponerTareasDeEjemplo(
  variables: Record<string, string | undefined>,
  decir: (linea: string) => void,
): Promise<boolean> {
  try {
    const entorno = leerEntorno(variables);
    if (new URL(entorno.ORIGEN_PUBLICO).hostname !== 'localhost') {
      decir('Esto solo funciona en desarrollo, con la oficina en localhost.');
      return false;
    }
    const prisma = new PrismaService(entorno);
    const guardar = new GuardarTareasService(
      new TareasRepository(prisma),
      prisma,
      new Reloj(),
      entorno,
    );
    try {
      decir(await ponerlas(prisma, guardar));
      return true;
    } finally {
      await prisma.$disconnect();
    }
  } catch (error) {
    decir(`No se han podido poner. ${String(error)}`);
    return false;
  }
}

async function ponerlas(prisma: PrismaService, servicio: GuardarTareasService): Promise<string> {
  const usuarias = await prisma.usuaria.findMany({
    where: { tareas: { none: {} } },
    select: { id: true },
  });
  const tareas = crearTareasInventadas(leerDia(new Date()));
  for (const { id } of usuarias) {
    await servicio.guardar(id, { guardar: tareas, quitar: [], soltar: [] });
  }
  return usuarias.length > 0
    ? `Puestas ${tareas.length} tareas inventadas en ${usuarias.length} cuenta.`
    : 'No hay ninguna cuenta sin tareas: no mezclo las inventadas con las que ya hay.';
}
