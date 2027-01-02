import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { leerDelCarril } from './carriles.js';

export async function ejecutarEnLaBase(orden: string): Promise<void> {
  const contenedor = leerDelCarril('CONTENEDOR_DE_LA_BASE');
  const psql = ['psql', '-U', 'postgres', '-d', 'oficina', '-c', orden];
  await promisify(execFile)('docker', ['exec', contenedor, ...psql]);
}
