import type { Acceso, Accesos } from '@oficina/contratos/acceso/accesos-abiertos';

import { redactarFinal, redactarMomentoPasado } from '../../../compartido/fechas/redactar-fecha';

export type { Acceso, Accesos };

export function redactarUltimoUso({ sesion }: Acceso, ahora = new Date()): string {
  return sesion ? `Usado ${redactarMomentoPasado(sesion.ultimoUsoEn, ahora)}` : 'Sin abrir';
}

export function contarLosDatos({ sesion, confianza }: Acceso, ahora = new Date()) {
  return [
    { nombre: 'Entró', detalle: sesion && redactarMomentoPasado(sesion.creadaEn, ahora) },
    { nombre: 'Último uso', detalle: sesion && redactarMomentoPasado(sesion.ultimoUsoEn, ahora) },
    { nombre: 'Dónde', detalle: sesion?.sitio },
    { nombre: 'No pide el código', detalle: confianza && redactarFinal(confianza.caducaEn, ahora) },
  ].filter(({ detalle }) => detalle);
}
