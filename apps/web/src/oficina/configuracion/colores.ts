import { DEPARTAMENTOS, esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';
import { Color } from 'three';
import { z } from 'zod';

const esquemaColor = z.string().regex(/^#[\da-f]{6}$/i, 'Tiene que ser un color como #a1b2c3.');

// Con un color que no entiende, Three.js solo avisa por consola y pinta de blanco.
const esquemaColoresDeLaEscena = z.object({
  madera: esquemaColor,
  personaje: esquemaColor,
  muebles: z.object({
    madera: esquemaColor,
    claro: esquemaColor,
    planta: esquemaColor,
    cristal: esquemaColor,
  }),
  zonas: z.record(esquemaDepartamento, esquemaColor),
});

export type ColoresDeLaEscena = z.infer<typeof esquemaColoresDeLaEscena>;

/** `zona` es el color del departamento; los demás son iguales en toda la oficina. */
export type Tono = 'zona' | keyof ColoresDeLaEscena['muebles'];

/** Parte de blanco que se mezcla en las plataformas. */
const SUAVIDAD = 0.35;

/** Los colores se definen una sola vez, en `estilos/tema.css`. */
export function leerColoresDeLaEscena(): ColoresDeLaEscena {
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
    zonas: Object.fromEntries(DEPARTAMENTOS.map((id) => [id, leer(`departamento-${id}`)])),
  });
}

/** El color de la plataforma: el del departamento, más claro. */
export function suavizarColor(color: string): string {
  return `#${new Color(color).lerp(new Color('white'), SUAVIDAD).getHexString()}`;
}
