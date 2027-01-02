const COLORES = ['pared', 'superficie', 'principal'] as const;
const EN_OSCURO = /:root\[data-tema='oscuro'\] & \{([^}]*)\}/;
const HOJA_DE_ESTILOS = /\s*<link rel="stylesheet"[^>]*>/g;
const FIN_DEL_CUERPO = '</body>';

type ColoresDelArranque = Record<(typeof COLORES)[number], string>;

export function leerColoresDelArranque(tema: string) {
  const [, soloEnOscuro = ''] = EN_OSCURO.exec(tema) ?? [];
  return { claro: leerColores(tema), oscuro: leerColores(soloEnOscuro) };
}

export function redactarEstiloDelArranque(tema: string, arranque: string): string {
  const { claro, oscuro } = leerColoresDelArranque(tema);
  return [`:root{${declarar(claro)}}`, `:root[data-tema='oscuro']{${declarar(oscuro)}}`, arranque]
    .join('')
    .replaceAll(/\s+/g, ' ');
}

export function pintarAntesDeLosEstilos(html: string): string {
  const hojas = html.match(HOJA_DE_ESTILOS) ?? [];
  return html
    .replaceAll(HOJA_DE_ESTILOS, '')
    .replace(FIN_DEL_CUERPO, `${hojas.join('')}\n  ${FIN_DEL_CUERPO}`);
}

function leerColores(tema: string): ColoresDelArranque {
  const leer = (nombre: string) => {
    const valor = new RegExp(`--color-${nombre}: (#[0-9a-f]{6});`).exec(tema)?.[1];
    if (!valor) throw new Error(`Falta --color-${nombre} en tema.css`);
    return valor;
  };
  return { pared: leer('pared'), superficie: leer('superficie'), principal: leer('principal') };
}

function declarar(colores: ColoresDelArranque): string {
  return COLORES.map((nombre) => `--arranque-${nombre}:${colores[nombre]}`).join(';');
}
