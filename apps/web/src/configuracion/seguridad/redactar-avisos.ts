import type {
  DispositivosDeConfianza,
  SesionesAbiertas,
} from '@oficina/contratos/acceso/accesos-abiertos';

export type Sesion = SesionesAbiertas['elementos'][number];
export type Dispositivo = DispositivosDeConfianza['elementos'][number];

const HARA_FALTA_TODO = 'Para volver a entrar hará falta la contraseña y el código.';

export function avisarAlCerrarSesion({
  esDeEsteDispositivo,
  otrasDelDispositivo,
}: Sesion): string[] {
  if (esDeEsteDispositivo) {
    return ['Es de este mismo dispositivo, así que seguirá siendo de confianza.'];
  }
  return [HARA_FALTA_TODO, ...avisarDeLasOtras(otrasDelDispositivo)];
}

export function avisarAlCerrarLasDemas(): string[] {
  return ['Solo quedará abierta esta.', HARA_FALTA_TODO];
}

export function avisarAlOlvidar({ esEste, otrasSesiones }: Dispositivo): string[] {
  return [
    HARA_FALTA_TODO,
    ...(esEste ? ['Es el que estás usando: esta sesión sigue abierta.'] : []),
    ...avisarDeLasOtras(otrasSesiones),
  ];
}

function avisarDeLasOtras(cuantas: number): string[] {
  if (cuantas === 0) return [];
  return cuantas === 1
    ? ['También se cerrará otra sesión abierta en ese dispositivo.']
    : [`También se cerrarán otras ${cuantas} sesiones abiertas en ese dispositivo.`];
}
