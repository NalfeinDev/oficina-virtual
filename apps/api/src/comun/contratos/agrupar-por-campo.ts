import type { StandardSchemaValidationPipeOptions } from '@nestjs/common';
import type { CamposConError } from '@oficina/contratos/comun/error-de-api';

type Problemas = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

const TODO_EL_CONJUNTO = 'general';

export function agruparPorCampo(problemas: Problemas): CamposConError {
  const campos = new Map<string, string[]>();
  for (const { path = [], message } of problemas) {
    const campo =
      path.map((tramo) => String(typeof tramo === 'object' ? tramo.key : tramo)).join('.') ||
      TODO_EL_CONJUNTO;
    campos.set(campo, [...(campos.get(campo) ?? []), message]);
  }
  return Object.fromEntries(campos);
}
