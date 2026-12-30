import { DEPARTAMENTOS, esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';
import { z } from 'zod';

const esquemaColor = z.string().regex(/^#[\da-f]{6}$/i, 'Tiene que ser un color como #a1b2c3.');

// Con un color que no entiende, Three.js solo avisa por consola y pinta de blanco.
const esquemaColoresDeLaEscena = z.object({
  madera: esquemaColor,
  zonas: z.record(esquemaDepartamento, esquemaColor),
});

export type ColoresDeLaEscena = z.infer<typeof esquemaColoresDeLaEscena>;

/** Los colores se definen una sola vez, en `estilos/tema.css`. */
export function leerColoresDeLaEscena(): ColoresDeLaEscena {
  const estilos = getComputedStyle(document.documentElement);
  const leer = (nombre: string) => estilos.getPropertyValue(`--color-${nombre}`).trim();

  return esquemaColoresDeLaEscena.parse({
    madera: leer('madera'),
    zonas: Object.fromEntries(DEPARTAMENTOS.map((id) => [id, leer(`departamento-${id}`)])),
  });
}
