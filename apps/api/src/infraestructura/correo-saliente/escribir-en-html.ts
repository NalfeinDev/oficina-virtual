import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import {
  type Bloque,
  type Boton,
  type Recuadro,
  type ContenidoDeLaCarta,
  SI_NO_HAS_SIDO_TU,
} from './contenido-de-la-carta.js';
import { ESTILOS } from './estilos-de-la-carta.js';
import { type Firmante, FIRMANTES } from './firmantes.js';
import { type Dibujo, identificarImagen } from './imagenes.js';
import { envolverEnPagina } from './pagina-de-la-carta.js';

const ALTO_DEL_DIBUJO = 200;
const ANCHO_DEL_DIBUJO = {
  'kiro-asomado': 198,
  'kiro-puerta': 168,
  'clara-avion': 199,
  'vera-llave': 160,
} as const satisfies Record<Dibujo, number>;
const LADO_DEL_RETRATO = 64;
const ULTIMOS_ESPACIOS = / (?=(?:[^ ]+ )?[^ ]+$)/g;

export function escribirEnHtml(carta: ContenidoDeLaCarta): string {
  const partes = [
    escribirMembrete(),
    carta.dibujo && escribirDibujo(carta.dibujo),
    escribirFila(`<h1 style="${ESTILOS.titulo}">${escapar(carta.titulo)}</h1>`),
    ...carta.bloques.map(escribirBloque),
    escribirFirma(carta.firma, carta.despedida),
    escribirPie(carta),
  ];
  return envolverEnPagina(escapar(carta.asunto), partes.filter(Boolean).join('\n'));
}

function escribirFila(contenido: string, estilo: string = ESTILOS.fila): string {
  return `<tr><td align="center" style="${estilo}">${contenido}</td></tr>`;
}

function escribirMembrete(): string {
  return escribirFila(`<p class="suave" style="${ESTILOS.membrete}">${NOMBRE_APLICACION}</p>`);
}

function escribirDibujo(dibujo: Dibujo): string {
  return escribirFila(
    `<img src="cid:${identificarImagen(dibujo)}" width="${ANCHO_DEL_DIBUJO[dibujo]}" height="${ALTO_DEL_DIBUJO}" alt="" style="${ESTILOS.dibujo}">`,
  );
}

function escribirBloque(bloque: Bloque): string {
  if (bloque.tipo === 'frase')
    return escribirFila(`<p style="${ESTILOS.frase}">${unirElFinal(escapar(bloque.texto))}</p>`);
  if (bloque.tipo === 'recuadro') return escribirRecuadro(bloque);
  if (bloque.tipo === 'siNoHasSidoTu')
    return escribirCaja(
      'alerta',
      `<strong>${SI_NO_HAS_SIDO_TU}</strong><br>${escapar(bloque.texto)}`,
    );
  return escribirBoton(bloque);
}

function escribirBoton({ texto, enlace, nota }: Boton): string {
  const boton = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td class="boton" align="center" bgcolor="#5b41b8" style="${ESTILOS.boton}"><a class="letra-del-boton" href="${escapar(enlace)}" style="${ESTILOS.letraDelBoton}">${escapar(texto)}</a></td></tr></table>`;
  return escribirFila(
    nota ? `${boton}<p class="suave" style="${ESTILOS.nota}">${escapar(nota)}</p>` : boton,
  );
}

function escribirRecuadro({ lineas, nota }: Recuadro): string {
  const contenido = lineas.map(escapar).join('<br>');
  return escribirCaja(
    'recuadro',
    nota ? `${contenido}<p class="suave" style="${ESTILOS.nota}">${escapar(nota)}</p>` : contenido,
  );
}

function escribirCaja(tipo: 'recuadro' | 'alerta', contenido: string): string {
  return escribirFila(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="${tipo}" align="left" style="${ESTILOS[tipo]}">${contenido}</td></tr></table>`,
  );
}

function escribirFirma(firmante: Firmante, despedida: string): string {
  const { nombre, puesto, color } = FIRMANTES[firmante];
  return `<tr><td align="left" style="${ESTILOS.firma}">
<p style="${ESTILOS.despedida}">${escapar(despedida)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="${LADO_DEL_RETRATO}" valign="middle"><img src="cid:${identificarImagen(`${firmante}-retrato`)}" width="${LADO_DEL_RETRATO}" height="${LADO_DEL_RETRATO}" alt="" style="${ESTILOS.retrato}"></td>
<td width="16" style="${ESTILOS.hueco}">&nbsp;</td>
<td width="2" bgcolor="${color}" style="${ESTILOS.hueco}">&nbsp;</td>
<td width="16" style="${ESTILOS.hueco}">&nbsp;</td>
<td valign="middle" style="${ESTILOS.datosDeLaFirma}"><strong>${nombre}</strong><br><span class="suave" style="${ESTILOS.suave}">${puesto}<br>${NOMBRE_APLICACION}</span></td>
</tr></table>
</td></tr>`;
}

function escribirPie({ pie, bloques }: ContenidoDeLaCarta): string {
  const lineas = pie.map(escapar);
  const boton = bloques.find((bloque) => bloque.tipo === 'boton');
  if (boton) {
    const enlace = escapar(boton.enlace);
    lineas.push(
      `Si el botón no se abre, copia esta dirección:<br><a class="enlace" href="${enlace}" style="${ESTILOS.enlace}">${enlace}</a>`,
    );
  }
  if (lineas.length === 0) return '';
  const parrafos = lineas.map((linea) => `<p style="${ESTILOS.lineaDelPie}">${linea}</p>`).join('');
  return `<tr><td class="pie suave" align="left" style="${ESTILOS.pie}">${parrafos}</td></tr>`;
}

function unirElFinal(texto: string): string {
  return texto.replaceAll(ULTIMOS_ESPACIOS, '&nbsp;');
}

function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
