import { createContext, use } from 'react';

import { tieneCodigo } from '../../compartido/api/error-de-api';
import { useVolverAPedirLaSesion } from '../../funcionalidades/sesion/sesion.consultas';

type PedirIdentificacion = () => Promise<boolean>;

export const ContextoDeIdentificacion = createContext<PedirIdentificacion>(async () => false);

export function useAsegurarIdentificacion(): PedirIdentificacion {
  const pedirIdentificacion = use(ContextoDeIdentificacion);
  const volverAPedirLaSesion = useVolverAPedirLaSesion();

  return async () => {
    const { estaIdentificada } = await volverAPedirLaSesion();
    return estaIdentificada || pedirIdentificacion();
  };
}

export function useAccionConIdentificacion() {
  const pedirIdentificacion = use(ContextoDeIdentificacion);

  return async <Resultado>(
    accion: () => Promise<Resultado>,
  ): Promise<{ resultado: Resultado } | null> => {
    try {
      return { resultado: await accion() };
    } catch (error) {
      if (!tieneCodigo(error, 'HAY_QUE_IDENTIFICARSE')) throw error;
      if (!(await pedirIdentificacion())) return null;
      return { resultado: await accion() };
    }
  };
}
