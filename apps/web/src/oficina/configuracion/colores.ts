import { DEPARTAMENTOS, esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';
import { Color } from 'three';
import { z } from 'zod';

const esquemaColor = z.string().regex(/^#[\da-f]{6}$/i, 'Tiene que ser un color como #a1b2c3.');

const esquemaColoresDeLaEscena = z.object({
  madera: esquemaColor,
  personaje: esquemaColor,
  muebles: z.object({
    madera: esquemaColor,
    claro: esquemaColor,
    planta: esquemaColor,
    cristal: esquemaColor,
  }),
  comunes: z.object({ plataforma: esquemaColor, muebles: esquemaColor }),
  zonas: z.record(esquemaDepartamento, esquemaColor),
});

export type ColoresDeLaEscena = z.infer<typeof esquemaColoresDeLaEscena>;

export type Tono = 'zona' | keyof ColoresDeLaEscena['muebles'];

const PROPORCION_DE_BLANCO = 0.35;

export function leerColoresDelTema(): ColoresDeLaEscena {
  const estilos = getComputedStyle(document.documentElement);
  const leer = (nombre: string) => estilos.getPropertyValue(`--color-${nombre}`).trim();

  return esquemaColoresDeLaEscena.parse({
    madera: leer('madera'),
    personaje: leer('personaje'),
    muebles: {
      madera: leer('mueble-madera'),
      claro: leer('mueble-claro'),
      planta: leer('planta'),
      cristal: leer('cristal'),
    },
    comunes: { plataforma: leer('zona-comun'), muebles: leer('mueble-comun') },
    zonas: Object.fromEntries(DEPARTAMENTOS.map((id) => [id, leer(`departamento-${id}`)])),
  });
}

export function suavizarColor(color: string): string {
  return `#${new Color(color).lerp(new Color('white'), PROPORCION_DE_BLANCO).getHexString()}`;
}
