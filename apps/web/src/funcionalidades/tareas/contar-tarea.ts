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

export function contarLaHora({ hora, duracion }: Tarea): string {
  return hora ? redactarTramo(hora, duracion) : 'Sin hora';
}

export function contarCadaCuanto(tarea: Tarea, panel: Departamento): string | undefined {
  if (!tarea.repeticion || esDiscreta(tarea, panel)) return undefined;
  return TEXTOS_DE_LA_REPETICION[tarea.repeticion];
}

export function pedirLaPrimeraLinea(tarea: Tarea): string | undefined {
  if (EN_DISCRETO.includes(tarea.departamento)) return undefined;
  return tarea.descripcion.split('\n').find((linea) => linea.trim());
}

export function contarHastaCuando({ hora = '', duracion = 0 }: Tarea): string {
  return `Ahora, hasta ${ponerArticulo(sumarMinutos(hora, duracion))}`;
}

export function contarChoque(con: Tarea, otroDia?: string): string {
  const { hora = '', duracion } = con;
  const cuando = duracion ? `de ${redactarTramo(hora, duracion)}` : `a ${ponerArticulo(hora)}`;
  return enMayuscula(
    `${otroDia ? `${otroDia}, ` : ''}${cuando} ya tienes ${nombrarLaQueChoca(con)}.`,
  );
}

export function nombrarLaQueChoca({ texto, departamento }: Tarea): string {
  if (!EN_DISCRETO.includes(departamento)) return `«${texto}»`;
  return `una cita con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}

export function leerEnVozAlta(tarea: Tarea, panel: Departamento): string {
  const { avatar } = FICHAS_DE_DEPARTAMENTOS[tarea.departamento];
  const detalle = [tarea.hora && contarLaHora(tarea), contarCadaCuanto(tarea, panel)];
  const partes = [nombrarTarea(tarea, panel), detalle.filter(Boolean).join(' · ')];
  return [...partes, `con ${avatar}`].filter(Boolean).join(', ');
}

function esDiscreta({ departamento }: Tarea, panel: Departamento): boolean {
  return departamento !== panel && EN_DISCRETO.includes(departamento);
}

function nombrarEnDiscreto({ hora, departamento }: Tarea): string {
  return `${hora ? 'La cita' : 'Algo'} con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}
