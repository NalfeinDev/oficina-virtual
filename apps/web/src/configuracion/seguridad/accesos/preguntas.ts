import type { Acceso } from './accesos';

export type Pregunta =
  { que: 'cerrar' | 'olvidar'; acceso: Acceso } | { que: 'cerrarLosDemas'; acceso?: undefined };

interface TextosDeLaPregunta {
  titulo: string;
  tituloEnMovil: string;
  avisos: string[];
  boton: string;
}

const HARA_FALTA_TODO = 'Para volver a entrar hará falta la contraseña y el código.';

export function redactarPregunta({ que, acceso }: Pregunta): TextosDeLaPregunta {
  if (que === 'cerrarLosDemas') {
    return {
      titulo: '¿Cerrar todas las demás sesiones?',
      tituloEnMovil: '¿Cerrar las demás?',
      avisos: ['Solo quedará abierta esta.', HARA_FALTA_TODO],
      boton: 'Cerrar todas las demás',
    };
  }
  if (que === 'cerrar') {
    return {
      titulo: `¿Cerrar la sesión de ${acceso.dispositivo}?`,
      tituloEnMovil: '¿Cerrar la sesión?',
      avisos: avisarAlCerrar(acceso),
      boton: 'Cerrar la sesión',
    };
  }
  return {
    titulo: `¿Olvidar ${acceso.dispositivo}?`,
    tituloEnMovil: '¿Olvidarlo?',
    avisos: avisarAlOlvidar(acceso),
    boton: 'Olvidar el dispositivo',
  };
}

function avisarAlCerrar({ esDeEsteDispositivo, otrasDelDispositivo }: Acceso): string[] {
  if (esDeEsteDispositivo) {
    return ['Es de este mismo dispositivo, así que seguirá siendo de confianza.'];
  }
  return [HARA_FALTA_TODO, ...avisarDeLasOtras(otrasDelDispositivo)];
}

function avisarAlOlvidar({ sesion, esDeEsteDispositivo, otrasDelDispositivo }: Acceso): string[] {
  if (esDeEsteDispositivo) {
    return [
      HARA_FALTA_TODO,
      'Es el que estás usando: esta sesión sigue abierta.',
      ...avisarDeLasOtras(otrasDelDispositivo),
    ];
  }
  return [HARA_FALTA_TODO, ...avisarDeLasOtras(sesion ? otrasDelDispositivo + 1 : 0)];
}

function avisarDeLasOtras(cuantas: number): string[] {
  if (cuantas === 0) return [];
  return cuantas === 1
    ? ['También se cerrará otra sesión abierta en ese dispositivo.']
    : [`También se cerrarán otras ${cuantas} sesiones abiertas en ese dispositivo.`];
}
