import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { enMayuscula } from '../../compartido/fechas/redactar-dia';
import { ponerArticulo, redactarTramo, sumarMinutos } from '../../compartido/fechas/horas';
import { type Tarea, TEXTOS_DE_LA_REPETICION } from './tarea';

const EN_DISCRETO: readonly Departamento[] = ['salud', 'gastos'];
const NOMBRES_PROPIOS = ['Pluto', 'Mercadona', 'Netflix', 'Spotify', 'Bizum'];
const EMPIEZA_EN_MAYUSCULA_SIN_SER_SIGLA = /^\p{Lu}(?!\p{Lu})/u;

export function nombrarTarea(tarea: Tarea, panel: Departamento): string {
  if (!esDiscreta(tarea, panel)) return tarea.texto;
  return tarea.hora ? 'Cita' : nombrarEnDiscreto(tarea);
}

export function nombrarAlEmpezar(tarea: Tarea, panel: Departamento): string {
  return esDiscreta(tarea, panel) ? nombrarEnDiscreto(tarea) : tarea.texto;
}

export function nombrarEnUnaFrase(tarea: Tarea, panel: Departamento): string {
  const nombre = nombrarAlEmpezar(tarea, panel);
  if (NOMBRES_PROPIOS.some((propio) => nombre.startsWith(propio))) return nombre;
  return nombre.replace(EMPIEZA_EN_MAYUSCULA_SIN_SER_SIGLA, (letra) => letra.toLowerCase());
}

export function detallarTarea(tarea: Tarea, panel: Departamento): string {
  const { hora, duracion, repeticion } = tarea;
  const cadaCuanto = repeticion && TEXTOS_DE_LA_REPETICION[repeticion];
  const cuando = hora && redactarTramo(hora, duracion);
  return [cuando, !esDiscreta(tarea, panel) && cadaCuanto].filter(Boolean).join(' · ');
}

export function pedirLaPrimeraNota(tarea: Tarea): string | undefined {
  if (EN_DISCRETO.includes(tarea.departamento)) return undefined;
  return tarea.notas.split('\n').find((linea) => linea.trim());
}

export function contarHastaCuando({ hora = '', duracion = 0 }: Tarea): string {
  return `Ahora, hasta ${ponerArticulo(sumarMinutos(hora, duracion))}`;
}

export function contarChoque(con: Tarea, otroDia?: string): string {
  const { texto, departamento, hora = '', duracion } = con;
  const cuando = duracion ? `de ${redactarTramo(hora, duracion)}` : `a ${ponerArticulo(hora)}`;
  const que = EN_DISCRETO.includes(departamento)
    ? `una cita con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`
    : `«${texto}»`;
  return enMayuscula(`${otroDia ? `${otroDia}, ` : ''}${cuando} ya tienes ${que}.`);
}

export function leerEnVozAlta(tarea: Tarea, panel: Departamento): string {
  const { avatar } = FICHAS_DE_DEPARTAMENTOS[tarea.departamento];
  const partes = [nombrarTarea(tarea, panel), detallarTarea(tarea, panel), `con ${avatar}`];
  return partes.filter(Boolean).join(', ');
}

function esDiscreta({ departamento }: Tarea, panel: Departamento): boolean {
  return departamento !== panel && EN_DISCRETO.includes(departamento);
}

function nombrarEnDiscreto({ hora, departamento }: Tarea): string {
  return `${hora ? 'La cita' : 'Algo'} con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}
