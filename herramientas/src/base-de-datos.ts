import { levantarServicio } from './servicio-de-docker.ts';

export function levantarBase(puerto: number): Promise<void> {
  return levantarServicio({
    nombre: 'postgres',
    puertos: [puerto],
    paraQue: 'la base de datos',
    comoCambiarlo: 'Páralo, o cambia BD_PUERTO en el .env.',
  });
}
