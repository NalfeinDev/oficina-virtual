import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const BORRAR = 'DELETE FROM intentos_acceso';

export async function olvidarIntentos(): Promise<void> {
  const contenedor = process.env['CONTENEDOR_DE_LA_BASE'];
  if (!contenedor) throw new Error('No se sabe cuál es la base de datos de pruebas.');
  const psql = ['psql', '-U', 'postgres', '-d', 'oficina', '-c', BORRAR];
  await promisify(execFile)('docker', ['exec', contenedor, ...psql]);
}
