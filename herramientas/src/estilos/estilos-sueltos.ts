import type { Resultado } from '../ejecutar.ts';
import { revisarArchivos } from '../revisar-archivos.ts';

interface EstiloSuelto {
  linea: number;
  texto: string;
}

interface Regla {
  encontrar: RegExp;
  esDelTema: (valor: string) => boolean;
}

const COMPONENTE = /^apps\/web\/src\/(?!pruebas\/|.*\.test\.).*\.tsx?$/;
const CARTA = /^apps\/api\/src\/infraestructura\/correo-saliente\/(?!.*\.spec\.).*\.ts$/;
const COLORES_DE_LA_ESCENA = /^apps\/web\/src\/oficina\/(escena|configuracion)\//;

const RADIOS = ['full', 'none', 'minimo', 'pequenio', 'medio', 'base', 'cristal'];
const TAMANIOS_DE_LETRA = ['detalle', 'xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', 'pagina'];
const COLORES_DEL_QR = ['fill-white', 'fill-black'];
const RADIOS_DE_LA_CARTA = [16, 24];
const ESPACIO = 8;
const DETALLE = 4;
const PIXELES_POR_PASO = 4;

const esMultiploDe8 = (pixeles: number) => pixeles % ESPACIO === 0 || pixeles === DETALLE;
const esEspacioDelTema = (valor: string) =>
  /^(auto|px|margen)$/.test(valor) || esMultiploDe8(Number(valor) * PIXELES_POR_PASO);
const nunca = () => false;

const REGLAS_DE_COMPONENTE: Regla[] = [
  {
    encontrar: /(?<![\w-])-?(?:[mp][trblxyse]?|gap(?:-[xy])?|space-[xy])-(\[[^\]]+\]|[\d.]+|px)/g,
    esDelTema: esEspacioDelTema,
  },
  {
    encontrar:
      /(?<![\w-])rounded(?:-(?:[trblse]|[tb][lr]|[se][se]))?(?:-(\[[^\]]+\]|\w+))?(?![\w-])/g,
    esDelTema: (valor) => RADIOS.includes(valor),
  },
  {
    encontrar: /(?<![\w-])text-(\[[\d.]+(?:rem|em|px)\]|(?:\d?xs|sm|base|lg|\d?xl))(?![\w-])/g,
    esDelTema: (valor) => TAMANIOS_DE_LETRA.includes(valor),
  },
  {
    encontrar:
      /(?<![\w-])((?:bg|text|border|outline|fill|stroke|ring|shadow|from|via|to|accent|caret|decoration)-(?:white|black|[a-z]+-\d{2,3}|\[(?:#|rgb|hsl|oklch)[^\]]*\]))(?![\w-])/g,
    esDelTema: (valor) => COLORES_DEL_QR.includes(valor),
  },
  { encontrar: /(strokeWidth)=/g, esDelTema: nunca },
];

const COLOR_ESCRITO: Regla = {
  encontrar: /(['"`](?:#[\da-f]{3,8}|(?:rgb|hsl|oklch)a?\([^'"`]*\))['"`])/gi,
  esDelTema: nunca,
};

const REGLAS_DE_LA_CARTA: Regla[] = [
  {
    encontrar: /(?:padding|margin)[a-z-]*:([^;'"`]+)/g,
    esDelTema: (valor) =>
      [...valor.matchAll(/(\d+)px/g)].every(([, pixeles]) => esMultiploDe8(Number(pixeles))),
  },
  {
    encontrar: /border-radius:(\d+)px/g,
    esDelTema: (valor) => RADIOS_DE_LA_CARTA.includes(Number(valor)),
  },
];

const QUE_HACER =
  'Los espacios van de 8 en 8 píxeles (4, solo en detalles). Los radios, las letras y los\n' +
  'colores salen de apps/web/src/estilos/tema.css, y los iconos no cambian de grosor.';

export function buscarEstilosSueltos(archivo: string, contenido: string): EstiloSuelto[] {
  return elegirReglas(archivo).flatMap(({ encontrar, esDelTema }) =>
    [...contenido.matchAll(encontrar)]
      .filter(([, valor = '']) => !esDelTema(valor))
      .map(({ 0: texto, index }) => ({
        linea: contenido.slice(0, index).split('\n').length,
        texto,
      })),
  );
}

export function comprobarEstilos(): Promise<Resultado> {
  return revisarArchivos({
    seRevisa: (archivo) => elegirReglas(archivo).length > 0,
    buscar: buscarEstilosSueltos,
    todoBien: 'Sin estilos fuera del tema.',
    queHacer: QUE_HACER,
  });
}

function elegirReglas(archivo: string): Regla[] {
  if (CARTA.test(archivo)) return REGLAS_DE_LA_CARTA;
  if (!COMPONENTE.test(archivo)) return [];
  if (COLORES_DE_LA_ESCENA.test(archivo)) return REGLAS_DE_COMPONENTE;
  return [...REGLAS_DE_COMPONENTE, COLOR_ESCRITO];
}
