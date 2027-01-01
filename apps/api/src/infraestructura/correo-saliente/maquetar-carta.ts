import type { Carta } from './correo-saliente.js';
import { envolverEnPagina, ESTILOS } from './pagina-de-la-carta.js';

export type Bloque =
  | { tipo: 'parrafo' | 'destacado'; texto: string }
  | { tipo: 'datos'; lineas: string[] }
  | { tipo: 'boton'; texto: string; enlace: string };

const SALUDO = 'Hola:';
const DESPEDIDA = 'Un abrazo,';
const QUIEN_FIRMA = 'Clara, desde tu oficina';

export function maquetarCarta(asunto: string, bloques: Bloque[]): Omit<Carta, 'para'> {
  const carta: Bloque[] = [
    { tipo: 'parrafo', texto: SALUDO },
    ...bloques,
    { tipo: 'datos', lineas: [DESPEDIDA, QUIEN_FIRMA] },
  ];
  return {
    asunto,
    texto: carta.map(escribirEnTexto).join('\n\n'),
    html: envolverEnPagina(escapar(asunto), carta.map(escribirEnHtml).join('\n')),
  };
}

function escribirEnTexto(bloque: Bloque): string {
  if (bloque.tipo === 'datos') return bloque.lineas.join('\n');
  return bloque.tipo === 'boton' ? bloque.enlace : bloque.texto;
}

function escribirEnHtml(bloque: Bloque): string {
  if (bloque.tipo === 'boton') return escribirBoton(bloque.texto, bloque.enlace);
  if (bloque.tipo === 'datos') {
    return `<p style="${ESTILOS.parrafo}">${bloque.lineas.map(escapar).join('<br>')}</p>`;
  }
  const texto = escapar(bloque.texto);
  const contenido = bloque.tipo === 'destacado' ? `<strong>${texto}</strong>` : texto;
  return `<p style="${ESTILOS.parrafo}">${contenido}</p>`;
}

function escribirBoton(texto: string, enlace: string): string {
  const destino = escapar(enlace);
  return `<p style="${ESTILOS.parrafo}"><a class="boton" href="${destino}" style="${ESTILOS.boton}">${escapar(texto)}</a></p>
<p class="suave" style="${ESTILOS.pequenio}">Si el botón no se abre, copia esta dirección en tu navegador:<br><a class="enlace" href="${destino}" style="${ESTILOS.enlace}">${destino}</a></p>`;
}

function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
