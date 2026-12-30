import { ejecutar } from './ejecutar.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre } from './requisitos.ts';

/** Levanta la base si no lo está y vuelve cuando acepta conexiones. */
export async function levantarBase(puerto: number): Promise<void> {
  if (!(await estaEnMarcha())) {
    await comprobarPuertoLibre({
      puerto,
      direcciones: ['127.0.0.1'],
      paraQue: 'la base de datos',
      comoCambiarlo: 'Páralo, o cambia BD_PUERTO en el .env.',
    });
  }

  const { codigo, salida } = await ejecutar('docker', [
    'compose',
    'up',
    '--detach',
    '--wait',
    'postgres',
  ]);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(
    `La base de datos no ha arrancado:\n${salida}\nMás detalles: docker compose logs postgres`,
  );
}

async function estaEnMarcha(): Promise<boolean> {
  const { codigo, salida } = await ejecutar('docker', [
    'compose',
    'ps',
    '--status=running',
    '--quiet',
    'postgres',
  ]);
  return codigo === 0 && salida !== '';
}
