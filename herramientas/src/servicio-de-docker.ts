import { ejecutar } from './ejecutar.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre } from './requisitos.ts';

interface Servicio {
  nombre: string;
  puertos: number[];
  paraQue: string;
  comoCambiarlo: string;
}

export async function levantarServicio({
  nombre,
  puertos,
  paraQue,
  comoCambiarlo,
}: Servicio): Promise<void> {
  if (!(await estaEnMarcha(nombre))) {
    for (const puerto of puertos) {
      await comprobarPuertoLibre({
        puerto,
        direcciones: ['127.0.0.1'],
        paraQue,
        comoCambiarlo,
      });
    }
  }

  const { codigo, salida } = await ejecutar('docker', [
    'compose',
    'up',
    '--detach',
    '--wait',
    nombre,
  ]);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(
    `No ha arrancado ${paraQue}:\n${salida}\nMás detalles: docker compose logs ${nombre}`,
  );
}

async function estaEnMarcha(nombre: string): Promise<boolean> {
  const { codigo, salida } = await ejecutar('docker', [
    'compose',
    'ps',
    '--status=running',
    '--quiet',
    nombre,
  ]);
  return codigo === 0 && salida !== '';
}
