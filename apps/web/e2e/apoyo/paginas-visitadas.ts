import path from 'node:path';

import type { BrowserContext } from '@playwright/test';

import { PAGINAS_DE_CADA_RECORRIDO } from './paginas-de-cada-recorrido.js';

const PAGINA_DESCARGADA = /\/assets\/(Pagina\w+)-[^/]+\.js$/;

export function apuntarPaginas(contexto: BrowserContext, visitadas: Set<string>): void {
  contexto.on('request', (peticion) => {
    const pagina = PAGINA_DESCARGADA.exec(new URL(peticion.url()).pathname)?.[1];
    if (pagina) visitadas.add(pagina);
  });
}

export function buscarSinApuntar(archivo: string, visitadas: Set<string>): string[] {
  const apuntadas = PAGINAS_DE_CADA_RECORRIDO[path.basename(archivo)];
  return apuntadas ? [...visitadas].filter((pagina) => !apuntadas.includes(pagina)) : [];
}
