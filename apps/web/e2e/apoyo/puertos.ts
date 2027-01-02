import { CARRIL } from './carriles.ts';

export const DIRECCION_LOCAL = '127.0.0.1';
export const PUERTOS_DE_LA_API = 3100;
export const PUERTOS_DE_LA_WEB = 4173;
export const PUERTO_API = PUERTOS_DE_LA_API + CARRIL;
export const PUERTO_CORREO = 3125 + CARRIL;
export const PUERTO_WEB = PUERTOS_DE_LA_WEB + CARRIL;
export const URL_API = `http://${DIRECCION_LOCAL}:${PUERTO_API}/api`;
export const URL_WEB = `https://localhost:${PUERTO_WEB}`;
