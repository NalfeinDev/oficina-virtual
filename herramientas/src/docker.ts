import { ejecutar } from './ejecutar.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';

const ESPERA_A_DOCKER_EN_MS = 15_000;

export async function comprobarDocker(paraQue: string, programa = 'docker'): Promise<void> {
  const { codigo } = await ejecutar(programa, ['info'], { limiteEnMs: ESPERA_A_DOCKER_EN_MS });
  if (codigo === 0) return;
  throw new RequisitoIncumplido(
    `Docker no responde, y hace falta para ${paraQue}.\n` +
      'Abre Docker Desktop, espera a que termine de arrancar y repite el comando.',
  );
}
