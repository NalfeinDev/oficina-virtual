import { HttpStatus } from '@nestjs/common';
import type { CodigoDeError } from '@oficina/contratos/comun/error-de-api';

interface FichaDeError {
  estado: HttpStatus;
  mensaje: string;
}

export const FICHAS_DE_ERROR = {
  DATOS_NO_VALIDOS: {
    estado: HttpStatus.BAD_REQUEST,
    mensaje: 'Hay datos que no son válidos. Revísalos y vuelve a intentarlo.',
  },
  PETICION_NO_VALIDA: {
    estado: HttpStatus.BAD_REQUEST,
    mensaje: 'No hemos entendido lo que nos ha llegado. Vuelve a intentarlo.',
  },
  PETICION_DEMASIADO_GRANDE: {
    estado: HttpStatus.PAYLOAD_TOO_LARGE,
    mensaje: 'Es demasiado largo para guardarlo. Acórtalo y vuelve a intentarlo.',
  },
  SIN_SESION: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje: 'Tienes que entrar para ver esto.',
  },
  ORIGEN_NO_PERMITIDO: {
    estado: HttpStatus.FORBIDDEN,
    mensaje: 'Por seguridad, esto solo se puede hacer desde la propia oficina.',
  },
  DEMASIADAS_PETICIONES: {
    estado: HttpStatus.TOO_MANY_REQUESTS,
    mensaje: 'Demasiadas peticiones seguidas. Espera un minuto y vuelve a intentarlo.',
  },
  CREDENCIALES_NO_VALIDAS: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje: 'El correo o la contraseña no coinciden.',
  },
  CODIGO_NO_VALIDO: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje: 'Ese código no es correcto o ya se ha usado. Prueba con el siguiente.',
  },
  PASO_CADUCADO: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje:
      'Ha pasado demasiado tiempo o ha habido muchos fallos. Escribe otra vez tu contraseña.',
  },
  ENLACE_NO_VALIDO: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje: 'Este enlace ya se ha usado o ha caducado. Pide otro y seguimos.',
  },
  ALTA_CADUCADA: {
    estado: HttpStatus.UNAUTHORIZED,
    mensaje: 'Se ha acabado el tiempo para terminar. Pide otro enlace a quien te dio este.',
  },
  DEMASIADOS_INTENTOS: {
    estado: HttpStatus.TOO_MANY_REQUESTS,
    mensaje: 'Demasiados intentos seguidos. Espera un poco y vuelve a probar.',
  },
  SERVICIO_OCUPADO: {
    estado: HttpStatus.SERVICE_UNAVAILABLE,
    mensaje: 'Hay demasiado trabajo a la vez. Vuelve a intentarlo en un momento.',
  },
  RUTA_NO_ENCONTRADA: {
    estado: HttpStatus.NOT_FOUND,
    mensaje: 'Esto no existe o ha cambiado de sitio.',
  },
  ERROR_INTERNO: {
    estado: HttpStatus.INTERNAL_SERVER_ERROR,
    mensaje: 'Algo ha fallado por nuestra parte. Vuelve a intentarlo en un momento.',
  },
} as const satisfies Record<CodigoDeError, FichaDeError>;
