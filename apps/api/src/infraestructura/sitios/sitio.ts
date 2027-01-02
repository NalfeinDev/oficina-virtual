import { z } from 'zod';

const ESPANA = 'ES';
const DETALLE_ENTRE_PARENTESIS = /\s*\(.*\)$/;
const PAISES = new Intl.DisplayNames(['es'], { type: 'region', fallback: 'none' });

const REGIONES_EN_ESPANOL: Record<string, string> = {
  Andalusia: 'Andalucía',
  Aragon: 'Aragón',
  'Balearic Islands': 'Islas Baleares',
  'Basque Country': 'País Vasco',
  'Canary Islands': 'Canarias',
  'Castille and León': 'Castilla y León',
  'Castille-La Mancha': 'Castilla-La Mancha',
  Catalonia: 'Cataluña',
  Navarre: 'Navarra',
  Valencia: 'Comunidad Valenciana',
};

const CIUDADES_EN_ESPANOL: Record<string, string> = {
  Cadiz: 'Cádiz',
  Castellon: 'Castellón',
  Cordova: 'Córdoba',
  'Ibiza Town': 'Ibiza',
  Mahon: 'Mahón',
  Seville: 'Sevilla',
};

export interface Sitio {
  ciudad: string | null;
  region: string | null;
  pais: string;
}

const esquemaNombre = z
  .object({ names: z.object({ en: z.string() }) })
  .transform(({ names }) => names.en.replace(DETALLE_ENTRE_PARENTESIS, ''));

const esquemaFicha = z.object({
  city: esquemaNombre.optional(),
  subdivisions: z.array(esquemaNombre).optional(),
  country: z.object({ iso_code: z.string().regex(/^[A-Z]{2}$/) }),
});

export function leerSitio(ficha: unknown): Sitio | undefined {
  const { data } = esquemaFicha.safeParse(ficha);
  if (!data) return undefined;
  const pais = data.country.iso_code;
  const ciudad = data.city || null;
  const region = data.subdivisions?.[0] || null;
  if (pais !== ESPANA) return { ciudad, region, pais };
  return {
    ciudad: ciudad && (CIUDADES_EN_ESPANOL[ciudad] ?? ciudad),
    region: region && (REGIONES_EN_ESPANOL[region] ?? region),
    pais,
  };
}

export function describirSitio({ ciudad, region, pais }: Sitio): string {
  const nombreDelPais = PAISES.of(pais) ?? pais;
  const zona = pais === ESPANA ? (region ?? nombreDelPais) : nombreDelPais;
  if (!ciudad) return `en ${zona} (aproximado)`;
  return `cerca de ${ciudad === zona ? ciudad : `${ciudad}, ${zona}`} (aproximado)`;
}
