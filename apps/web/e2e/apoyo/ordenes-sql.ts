import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export async function ejecutarEnLaBase(orden: string): Promise<void> {
  const contenedor = process.env['CONTENEDOR_DE_LA_BASE'];
  if (!contenedor) throw new Error('No se sabe cuál es la base de datos de pruebas.');
  const psql = ['psql', '-U', 'postgres', '-d', 'oficina', '-c', orden];
  await promisify(execFile)('docker', ['exec', contenedor, ...psql]);
}
