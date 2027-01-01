import { useNavigate } from 'react-router';

import { redactarError } from '../compartido/api/contar-fallos';
import { esFalloDeConexion } from '../compartido/api/error-de-api';
import { useSalir } from '../funcionalidades/sesion/sesion.consultas';

const SIN_CONFIRMAR =
  'No hay conexión y la sesión puede seguir abierta. Mira si tienes internet y vuelve a intentarlo.';

export function useCerrarSesion() {
  const irA = useNavigate();
  const { mutate, isPending, error } = useSalir(() => void irA('/entrar', { replace: true }));

  return {
    cerrar: () => mutate(),
    estaCerrando: isPending,
    fallo: error ? redactarFalloAlSalir(error) : undefined,
  };
}

function redactarFalloAlSalir(error: Error): string {
  return esFalloDeConexion(error) ? SIN_CONFIRMAR : redactarError(error);
}
