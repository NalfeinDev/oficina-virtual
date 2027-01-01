import { z } from 'zod';

import { crearEsquemaDePagina } from '../comun/paginacion.js';

export const esquemaIdentificador = z.strictObject({ id: z.uuid() });

export const esquemaAcceso = z.strictObject({
  id: z.uuid(),
  dispositivo: z.string(),
  sesion: z
    .strictObject({
      creadaEn: z.iso.datetime(),
      ultimoUsoEn: z.iso.datetime(),
      sitio: z.string().nullable(),
    })
    .nullable(),
  confianza: z.strictObject({ id: z.uuid(), caducaEn: z.iso.datetime() }).nullable(),
  esElActual: z.boolean(),
  esDeEsteDispositivo: z.boolean(),
  otrasDelDispositivo: z.int().min(0),
});

export const esquemaAccesos = crearEsquemaDePagina(esquemaAcceso);

export const esquemaSesionesAbiertas = crearEsquemaDePagina(
  z.strictObject({
    id: z.uuid(),
    dispositivo: z.string(),
    sitio: z.string().nullable(),
    creadaEn: z.iso.datetime(),
    ultimoUsoEn: z.iso.datetime(),
    esLaActual: z.boolean(),
    esDeEsteDispositivo: z.boolean(),
    otrasDelDispositivo: z.int().min(0),
  }),
);

export const esquemaDispositivosDeConfianza = crearEsquemaDePagina(
  z.strictObject({
    id: z.uuid(),
    nombre: z.string(),
    creadoEn: z.iso.datetime(),
    caducaEn: z.iso.datetime(),
    esEste: z.boolean(),
    otrasSesiones: z.int().min(0),
  }),
);

export type Identificador = z.infer<typeof esquemaIdentificador>;
export type Acceso = z.infer<typeof esquemaAcceso>;
export type Accesos = z.infer<typeof esquemaAccesos>;
export type SesionesAbiertas = z.infer<typeof esquemaSesionesAbiertas>;
export type DispositivosDeConfianza = z.infer<typeof esquemaDispositivosDeConfianza>;
