import type { CodigoDeError } from '@oficina/contratos/comun/error-de-api';
import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { redactarError } from '../../../compartido/api/contar-fallos';
import { tieneCodigo } from '../../../compartido/api/error-de-api';
import type { EnvioFallido, SinConfirmar } from './sin-confirmar';

const NO_SE_ARREGLAN_REPITIENDO: CodigoDeError[] = [
  'NO_ENCONTRADO',
  'DATOS_NO_VALIDOS',
  'DEMASIADAS_TAREAS',
];

export interface Aviso {
  de: Departamento;
  frase: string;
  loEscrito?: string | undefined;
  sePuedeRepetir: boolean;
}

export function redactarAviso({ fallidos, seHaPisadoOtroCambio }: SinConfirmar): Aviso | undefined {
  const fallido = fallidos.find(seArreglaRepitiendo) ?? fallidos.at(-1);
  if (fallido) {
    const { error, cambios } = fallido;
    const [tarea] = cambios.guardar;
    const sePuedeRepetir = seArreglaRepitiendo(fallido);
    return {
      de: tarea?.departamento ?? 'coordinacion',
      frase: redactarFallo(error, sePuedeRepetir),
      loEscrito: tarea?.texto,
      sePuedeRepetir,
    };
  }
  if (!seHaPisadoOtroCambio) return undefined;
  return {
    de: 'coordinacion',
    frase: 'Esto también lo habías cambiado en otro sitio. Me quedo con lo último que has hecho.',
    sePuedeRepetir: false,
  };
}

function seArreglaRepitiendo({ error }: EnvioFallido): boolean {
  return !NO_SE_ARREGLAN_REPITIENDO.some((codigo) => tieneCodigo(error, codigo));
}

function redactarFallo(error: unknown, sePuedeRepetir: boolean): string {
  if (sePuedeRepetir)
    return 'No me ha entrado a la primera. Te lo guardo aquí: ¿probamos otra vez?';
  if (tieneCodigo(error, 'NO_ENCONTRADO')) {
    return 'Esto ya no está: lo habrás borrado en otro sitio. Lo dejo como estaba.';
  }
  return redactarError(error);
}
