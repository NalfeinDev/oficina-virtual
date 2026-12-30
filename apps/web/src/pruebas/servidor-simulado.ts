import { setupServer } from 'msw/node';

/** Sin respuestas por defecto: cada prueba declara las que necesita. */
export const servidorSimulado = setupServer();
