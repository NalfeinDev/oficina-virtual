import { useNavigate } from 'react-router';

import { esFalloDeConexion } from '../compartido/api/error-de-api';
import { redactarError } from '../compartido/api/contar-fallos';
import { AvisoDelFormulario } from '../compartido/formularios/AvisoDelFormulario';
import { Button } from '../compartido/interfaz/button';
import { useSalir } from '../funcionalidades/sesion/sesion.consultas';

const SIN_CONFIRMAR =
  'No hay conexión y la sesión puede seguir abierta. Mira si tienes internet y vuelve a intentarlo.';

export function BotonDeSalir() {
  const irA = useNavigate();
  const { mutate, isPending, error } = useSalir(() => void irA('/entrar', { replace: true }));

  return (
    <div className="flex flex-col gap-2">
      <AvisoDelFormulario mensaje={error ? redactarFalloAlSalir(error) : undefined} />
      <Button
        variant="flotante"
        className="dark:border dark:border-white/24"
        estaCargando={isPending}
        onClick={() => mutate()}
      >
        {isPending ? 'Cerrando…' : 'Cerrar sesión'}
      </Button>
    </div>
  );
}

function redactarFalloAlSalir(error: Error): string {
  return esFalloDeConexion(error) ? SIN_CONFIRMAR : redactarError(error);
}
