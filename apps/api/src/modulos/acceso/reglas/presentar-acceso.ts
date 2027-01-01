import type { Acceso } from '@oficina/contratos/acceso/accesos-abiertos';

import { describirSitio } from '../../../infraestructura/sitios/sitio.js';

export interface SesionGuardada {
  id: string;
  dispositivo: string;
  dispositivoId: string | null;
  ciudad: string | null;
  region: string | null;
  pais: string | null;
  creadoEn: Date;
  ultimoUsoEn: Date;
}

interface DispositivoGuardado {
  id: string;
  nombre: string;
  caducaEn: Date;
}

export interface Contexto {
  actual: Pick<SesionGuardada, 'id' | 'dispositivoId'>;
  sesionesPorDispositivo: Map<string | null, number>;
}

export function presentarSesion(
  { id, dispositivo, dispositivoId, creadoEn, ultimoUsoEn, pais, ...sitio }: SesionGuardada,
  deConfianza: DispositivoGuardado | undefined,
  { actual, sesionesPorDispositivo }: Contexto,
): Acceso {
  return {
    id,
    dispositivo,
    sesion: {
      creadaEn: creadoEn.toISOString(),
      ultimoUsoEn: ultimoUsoEn.toISOString(),
      sitio: pais && describirSitio({ ...sitio, pais }),
    },
    confianza: deConfianza ? presentarConfianza(deConfianza) : null,
    esElActual: id === actual.id,
    esDeEsteDispositivo:
      id === actual.id || (dispositivoId !== null && dispositivoId === actual.dispositivoId),
    otrasDelDispositivo: (sesionesPorDispositivo.get(dispositivoId) ?? 1) - 1,
  };
}

export function presentarDispositivoSinAbrir(dispositivo: DispositivoGuardado): Acceso {
  return {
    id: dispositivo.id,
    dispositivo: dispositivo.nombre,
    sesion: null,
    confianza: presentarConfianza(dispositivo),
    esElActual: false,
    esDeEsteDispositivo: false,
    otrasDelDispositivo: 0,
  };
}

function presentarConfianza({ id, caducaEn }: DispositivoGuardado) {
  return { id, caducaEn: caducaEn.toISOString() };
}
