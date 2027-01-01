import { z } from 'zod';

const CANAL = 'sesion';
const ESTA_PESTANA = crypto.randomUUID();

const esquemaAviso = z.object({ suceso: z.enum(['ha-entrado', 'ha-salido']), de: z.string() });

type Suceso = z.infer<typeof esquemaAviso>['suceso'];

export function avisarALasDemasPestanas(suceso: Suceso): void {
  const canal = new BroadcastChannel(CANAL);
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- BroadcastChannel solo llega al mismo origen y no admite destino
  canal.postMessage({ suceso, de: ESTA_PESTANA });
  canal.close();
}

export function escucharALasDemasPestanas(alSuceder: Record<Suceso, () => void>): () => void {
  const canal = new BroadcastChannel(CANAL);
  canal.addEventListener('message', ({ data }) => {
    const aviso = esquemaAviso.safeParse(data).data;
    if (aviso && aviso.de !== ESTA_PESTANA) alSuceder[aviso.suceso]();
  });
  return () => canal.close();
}
