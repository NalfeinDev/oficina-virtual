import { setupServer } from 'msw/node';

import { API_DE_TAREAS } from './tareas-simuladas';

export const servidorSimulado = setupServer(...API_DE_TAREAS);
