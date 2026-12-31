import { HttpStatus, type INestApplication, RequestMethod } from '@nestjs/common';
import {
  HTTP_CODE_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
  ROUTE_ARGS_METADATA,
} from '@nestjs/common/constants.js';
import { RouteParamtypes } from '@nestjs/common/enums/route-paramtypes.enum.js';
import { ModulesContainer, Reflector } from '@nestjs/core';
import { z } from 'zod';

import { ConPaso, type PasoSinSesion } from '../../src/modulos/acceso/decoradores/paso.js';
import { ConIdentificacionReciente } from '../../src/modulos/acceso/decoradores/sesion.js';
import { LimiteEstricto, LimitePorHora } from '../../src/comun/guards/limite-de-peticiones.js';
import { Publica } from '../../src/comun/decoradores/publica.js';

const OPCIONES_DE_SALIDA = 'class_serializer:options';
const ENTRADAS = [RouteParamtypes.BODY, RouteParamtypes.QUERY, RouteParamtypes.PARAM].map(String);

const METODOS = {
  [RequestMethod.GET]: 'get',
  [RequestMethod.POST]: 'post',
  [RequestMethod.PUT]: 'put',
  [RequestMethod.PATCH]: 'patch',
  [RequestMethod.DELETE]: 'delete',
} as const;

type MetodoHttp = (typeof METODOS)[keyof typeof METODOS];

export interface Ruta {
  nombre: string;
  metodo: MetodoHttp;
  direccion: string;
  esPublica: boolean;
  paso: PasoSinSesion | undefined;
  exigeIdentificarse: boolean;
  tieneLimiteEstricto: boolean;
  limitePorHora: number | undefined;
  controlador: object;
  manejador: object;
  entradas: unknown[];
  salida: unknown;
  respondeVacio: boolean;
}

export function listarRutas(aplicacion: INestApplication): Ruta[] {
  const controladores = [...aplicacion.get(ModulesContainer).values()].flatMap((modulo) =>
    [...modulo.controllers.values()].flatMap(({ metatype }) => metatype ?? []),
  );
  return controladores.flatMap(listarLasDeUnControlador);
}

function listarLasDeUnControlador(controlador: object): Ruta[] {
  const reflector = new Reflector();
  const prototipo: Record<string, object> = Reflect.get(controlador, 'prototype');

  return Object.getOwnPropertyNames(prototipo).flatMap((metodo) => {
    const manejador = prototipo[metodo];
    if (!manejador || !Reflect.hasMetadata(METHOD_METADATA, manejador)) return [];

    const verbo: keyof typeof METODOS = Reflect.getMetadata(METHOD_METADATA, manejador);
    const metodoHttp = METODOS[verbo];
    const tramos = [controlador, manejador].map((destino) =>
      String(Reflect.getMetadata(PATH_METADATA, destino)).replaceAll(/^\/|\/$/g, ''),
    );
    const direccion = `/${tramos.filter(Boolean).join('/')}`;
    const destinos = [
      Reflect.get(prototipo, metodo),
      Reflect.get(controlador, 'prototype').constructor,
    ];
    const argumentos: Record<string, { schema?: unknown }> =
      Reflect.getMetadata(ROUTE_ARGS_METADATA, controlador, metodo) ?? {};
    return {
      nombre: `${metodoHttp.toUpperCase()} ${direccion}`,
      metodo: metodoHttp,
      direccion,
      esPublica: reflector.getAllAndOverride(Publica, destinos) ?? false,
      paso: reflector.getAllAndOverride<PasoSinSesion | undefined>(ConPaso, destinos),
      exigeIdentificarse: reflector.getAllAndOverride(ConIdentificacionReciente, destinos) ?? false,
      tieneLimiteEstricto: reflector.getAllAndOverride(LimiteEstricto, destinos) ?? false,
      limitePorHora: reflector.getAllAndOverride<number | undefined>(LimitePorHora, destinos),
      controlador,
      manejador,
      entradas: Object.entries(argumentos)
        .filter(([clave]) => ENTRADAS.includes(clave.split(':')[0] ?? ''))
        .map(([, { schema }]) => schema),
      salida: reflector.getAllAndOverride<{ schema?: unknown } | undefined>(
        OPCIONES_DE_SALIDA,
        destinos,
      )?.schema,
      respondeVacio: Reflect.getMetadata(HTTP_CODE_METADATA, manejador) === HttpStatus.NO_CONTENT,
    };
  });
}

export function buscarFallosDelContrato({ entradas, salida, respondeVacio }: Ruta): string[] {
  const fallos: string[] = [];
  if (entradas.some((esquema) => !esObjetoEstricto(esquema))) fallos.push('entrada sin cerrar');
  if (!salida && !respondeVacio) fallos.push('salida sin esquema');
  return fallos;
}

function esObjetoEstricto(esquema: unknown): boolean {
  return esquema instanceof z.ZodObject && esquema.def.catchall instanceof z.ZodNever;
}
