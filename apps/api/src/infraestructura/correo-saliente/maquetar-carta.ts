import type { ContenidoDeLaCarta } from './contenido-de-la-carta.js';
import type { Carta } from './correo-saliente.js';
import { escribirEnHtml } from './escribir-en-html.js';
import { escribirEnTexto } from './escribir-en-texto.js';
import { FIRMANTES } from './firmantes.js';

export function maquetarCarta(contenido: ContenidoDeLaCarta): Omit<Carta, 'para'> {
  const { asunto, firma, dibujo } = contenido;
  return {
    deParteDe: FIRMANTES[firma].nombre,
    asunto,
    texto: escribirEnTexto(contenido),
    html: escribirEnHtml(contenido),
    imagenes: [...(dibujo ? [dibujo] : []), `${firma}-retrato`],
  };
}
