import type { Response } from 'express';

import {
  MS_DE_LA_CONFIANZA,
  MS_DE_LA_SESION,
  MS_DEL_ENLACE_DE_ALTA,
  MS_SIN_VER_UN_CONOCIDO,
} from './duraciones.js';

export const COOKIES = {
  sesion: { nombre: '__Host-sesion', maxAge: MS_DE_LA_SESION },
  paso: { nombre: '__Host-paso', maxAge: MS_DEL_ENLACE_DE_ALTA },
  dispositivo: { nombre: '__Host-dispositivo', maxAge: MS_DE_LA_CONFIANZA },
  conocido: { nombre: '__Host-conocido', maxAge: MS_SIN_VER_UN_CONOCIDO },
} as const;

export type NombreDeCookie = keyof typeof COOKIES;

const ATRIBUTOS = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;

export function ponerCookie(
  respuesta: Response,
  cual: NombreDeCookie,
  identificador: string | undefined,
): void {
  if (!identificador) return;
  const { nombre, maxAge } = COOKIES[cual];
  respuesta.cookie(nombre, identificador, { ...ATRIBUTOS, maxAge });
}

export function quitarCookie(respuesta: Response, cual: NombreDeCookie): void {
  respuesta.clearCookie(COOKIES[cual].nombre, ATRIBUTOS);
}
