import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarAlDia } from '../../../compartido/fechas/redactar-dia';
import { redactarLaHora } from '../contar-tarea';
import type { Cambio as Correccion, Correcciones } from '../datos/corregir';
import { redactarCadaCuanto, redactarPasarTodas } from '../repetir/redactar-repeticion';
import type { Tarea } from '../tarea';
import type { Cambio } from '../tareas.consultas';

export interface Serie {
  frase: string;
  boton?: string | undefined;
  hacer: () => Cambio;
  alAcabar: (id: string | undefined, despues: Tarea[]) => { titulo?: string; frase?: string };
}

export interface Hecho extends Cambio {
  clave: string;
  titulo?: string | undefined;
  id?: string | undefined;
  idDeAntes?: string;
  pideLaHora?: boolean;
  horas?: Correcciones;
  serie?: Serie | undefined;
  frase?: string | undefined;
}

export function seRepite({ repeticion, hechaEl, dia }: Tarea): boolean {
  return repeticion !== undefined && !hechaEl && dia !== undefined;
}

export function contarLaSerie(tarea: Tarea): string {
  return `Se repite ${redactarCadaCuanto({ ...tarea, dia: tarea.dia ?? '' })}`;
}

export function contarLaSerieNueva(id: string | undefined, despues: Tarea[]) {
  const nueva = despues.find((una) => una.id === id);
  return nueva?.dia
    ? { frase: `Ahora, ${redactarCadaCuanto({ ...nueva, dia: nueva.dia })}` }
    : { frase: 'Todas, a algún día' };
}

export function nombrarPasarTodas(tarea: Tarea, dia: string | undefined): string | undefined {
  if (!dia) return 'Pasar todas a algún día';
  const nombre = redactarPasarTodas(tarea, dia);
  return nombre === redactarPasarTodas(tarea, tarea.dia ?? dia) ? undefined : nombre;
}

export function redactarLaDel(dia: string | undefined, hoy: string): string {
  return `la ${redactarAlDia(dia, hoy).replace(/^al /, 'del ').replace(/^a /, 'de ')}`;
}

export function redactarElCambio(tarea: Tarea, cambio: Correccion): string | undefined {
  if ('departamento' in cambio) return `con ${FICHAS_DE_DEPARTAMENTOS[tarea.departamento].avatar}`;
  return 'hora' in cambio || 'duracion' in cambio ? redactarLaHora(tarea) : undefined;
}

export function buscarLaQueQueda(
  { antes, despues }: Pick<Cambio, 'antes' | 'despues'>,
  id = '',
): string | undefined {
  const esNueva = (tarea: Tarea) => !antes.some((una) => una.id === tarea.id);
  return (despues.find((tarea) => tarea.id === id) ?? despues.find(esNueva))?.id;
}
