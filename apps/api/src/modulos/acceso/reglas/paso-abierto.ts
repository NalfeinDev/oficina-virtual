import type { TipoDeAccesoPendiente } from '../../../generado/prisma/client.js';

const FALLOS_CON_EL_CODIGO = 5;
const FALLOS_ELIGIENDO_CONTRASENA = 10;

interface EstadoDelPaso {
  tipo: TipoDeAccesoPendiente;
  contrasenaHash: string | null;
  fallos: number;
  caducaEn: Date;
}

export function sigueAbierto(paso: EstadoDelPaso, ahora: Date): boolean {
  const estaEligiendoContrasena = paso.tipo === 'alta' && !paso.contrasenaHash;
  const maximo = estaEligiendoContrasena ? FALLOS_ELIGIENDO_CONTRASENA : FALLOS_CON_EL_CODIGO;
  return paso.fallos < maximo && paso.caducaEn > ahora;
}
