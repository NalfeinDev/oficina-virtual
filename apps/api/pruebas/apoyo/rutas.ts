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

const OPCIONES_DE_SALIDA = 'class_serializer:options';
const ENTRADAS = [RouteParamtypes.BODY, RouteParamtypes.QUERY, RouteParamtypes.PARAM].map(String);

export interface Ruta {
  nombre: string;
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

    const verbo = RequestMethod[Number(Reflect.getMetadata(METHOD_METADATA, manejador))];
    const tramos = [controlador, manejador].map((destino) =>
      String(Reflect.getMetadata(PATH_METADATA, destino)).replaceAll(/^\/|\/$/g, ''),
    );
    const argumentos: Record<string, { schema?: unknown }> =
      Reflect.getMetadata(ROUTE_ARGS_METADATA, controlador, metodo) ?? {};
    return {
      nombre: `${verbo} /${tramos.filter(Boolean).join('/')}`,
      controlador,
      manejador,
      entradas: Object.entries(argumentos)
        .filter(([clave]) => ENTRADAS.includes(clave.split(':')[0] ?? ''))
        .map(([, { schema }]) => schema),
      salida: reflector.getAllAndOverride<{ schema?: unknown } | undefined>(OPCIONES_DE_SALIDA, [
        Reflect.get(prototipo, metodo),
        Reflect.get(controlador, 'prototype').constructor,
      ])?.schema,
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
