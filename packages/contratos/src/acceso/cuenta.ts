import { z } from 'zod';

import { esquemaSecretoDelEnlace } from './alta.js';
import { esquemaContrasena, esquemaContrasenaNueva } from './contrasena.js';
import { esquemaCorreo } from './correo.js';
import { esquemaCodigoDeAcceso, esquemaSeisCifras } from './segundo-factor.js';

export const esquemaContrasenaOlvidada = z.strictObject({ correo: esquemaCorreo });

export const esquemaComprobarEnlace = z.strictObject({ secreto: esquemaSecretoDelEnlace });

export const esquemaRestablecer = z.strictObject({
  secreto: esquemaSecretoDelEnlace,
  codigo: esquemaCodigoDeAcceso,
  contrasena: esquemaContrasenaNueva,
});

export const esquemaIdentificarse = z.strictObject({
  contrasena: esquemaContrasena,
  codigo: esquemaCodigoDeAcceso,
});

export const esquemaCambiarContrasena = z.strictObject({ contrasena: esquemaContrasenaNueva });

export const esquemaConfirmarSegundoFactor = z.strictObject({ codigo: esquemaSeisCifras });

export type ContrasenaOlvidada = z.infer<typeof esquemaContrasenaOlvidada>;
export type ComprobarEnlace = z.infer<typeof esquemaComprobarEnlace>;
export type Restablecer = z.infer<typeof esquemaRestablecer>;
export type Identificarse = z.infer<typeof esquemaIdentificarse>;
export type CambiarContrasena = z.infer<typeof esquemaCambiarContrasena>;
export type ConfirmarSegundoFactor = z.infer<typeof esquemaConfirmarSegundoFactor>;
