import { useMutation } from '@tanstack/react-query';

import { useAccionConIdentificacion } from '../identificacion/contexto';
import {
  cambiarContrasena,
  confirmarMovil,
  crearCodigos,
  empezarCambioDeMovil,
} from './seguridad.api';
import { usePonerAlDia } from './usePonerAlDia';

export function useCambiarContrasena(alCambiarla: () => void) {
  return useCambioImportante(cambiarContrasena, alCambiarla);
}

export function useEmpezarCambioDeMovil() {
  return useCambioImportante(empezarCambioDeMovil);
}

export function useConfirmarMovil() {
  return useCambioImportante(confirmarMovil);
}

export function useCrearCodigos(alCrearlos: () => void) {
  return useCambioImportante(crearCodigos, alCrearlos);
}

function useCambioImportante<Datos, Resultado>(
  cambiar: (datos: Datos) => Promise<Resultado>,
  alCambiar?: () => void,
) {
  const conIdentificacion = useAccionConIdentificacion();
  const ponerAlDia = usePonerAlDia();

  return useMutation({
    mutationFn: (datos: Datos) => conIdentificacion(() => cambiar(datos)),
    gcTime: 0,
    onSuccess: (hecho) => {
      if (!hecho) return;
      alCambiar?.();
      void ponerAlDia();
    },
  });
}
