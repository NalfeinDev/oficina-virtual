import { Navigate, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { Button } from '../../compartido/interfaz/button';
import { contarCodigos, quedanPocosCodigos } from '../../compartido/segundo-factor/contar-codigos';
import { useSesion } from '../../funcionalidades/sesion/sesion.consultas';

const CAMBIAR_DE_MOVIL = '/configuracion/movil';

const esquemaDestino = z.object({ volver: z.string() });

export function PaginaCodigoUsado() {
  const irA = useNavigate();
  const { state } = useLocation();
  const { data: sesion } = useSesion();
  const destino = esquemaDestino.safeParse(state).data;
  if (!destino || !sesion) return <Navigate replace to="/" />;

  const quedan = sesion.quedanCodigosDeRecuperacion;

  return (
    <MarcoDeAcceso
      enfocaElTitulo
      titulo="Ya estás dentro"
      frase={`Has usado un código de recuperación. ${contarCodigos(quedan)}`}
      asomado={<PersonajeAsomado personaje="kiro-asomado" />}
    >
      <p className="text-base leading-6">
        ¿Has cambiado de móvil o lo has perdido? Pon el código en el nuevo y te daré otros diez de
        recuperación.
        {quedanPocosCodigos(quedan) && ' Si no, crea otros en Configuración.'}
      </p>
      <Button className="mt-3" onClick={() => void irA(CAMBIAR_DE_MOVIL, { replace: true })}>
        Cambiar de móvil
      </Button>
      <Button variant="suave" onClick={() => void irA(destino.volver, { replace: true })}>
        Seguir a la oficina
      </Button>
    </MarcoDeAcceso>
  );
}
