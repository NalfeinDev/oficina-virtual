import path from 'node:path';

import { leerSiExiste } from '../leer-si-existe.ts';

export function estaAlDia(carpetaDeLaApi: string): boolean {
  const leer = (archivo: string) => leerSiExiste(path.join(carpetaDeLaApi, archivo));
  const cliente = leer('src/generado/prisma/internal/class.ts');
  const esquema = leer('prisma/schema.prisma');
  const paquete = leer('node_modules/prisma/package.json');
  if (!cliente || !esquema || !paquete) return false;

  const { version }: { version: string } = JSON.parse(paquete);
  return (
    cliente.includes(JSON.stringify(esquema)) &&
    cliente.includes(`"clientVersion": ${JSON.stringify(version)}`)
  );
}
