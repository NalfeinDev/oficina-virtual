import { useNavigate } from 'react-router';

import { describirFallo } from '../../compartido/api/contar-fallos';
import { tieneCodigo } from '../../compartido/api/error-de-api';
import { Esperando } from '../../compartido/composicion/Esperando';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { InvitacionQueNoVale } from './InvitacionQueNoVale';
import { PasosDelAlta } from './PasosDelAlta';
import { useEnlaceDeAlta } from './useEnlaceDeAlta';

export function PaginaAlta() {
  const navegar = useNavigate();
  const irAEntrar = () => void navegar('/entrar', { replace: true });
  const { cuenta, marcha, error, estaAbriendo, reintentar, apuntarQueHaTerminado } =
    useEnlaceDeAlta();

  if (estaAbriendo) {
    return <Esperando>Preparando tu sitio…</Esperando>;
  }
  if (tieneCodigo(error, 'ENLACE_NO_VALIDO')) {
    return <InvitacionQueNoVale error={error} />;
  }
  if (error && !tieneCodigo(error, 'DATOS_NO_VALIDOS')) {
    return <PaginaDeError {...describirFallo(error)} alPulsar={reintentar} />;
  }
  if (cuenta ?? marcha !== 'sinEmpezar') {
    return (
      <PasosDelAlta
        cuenta={cuenta}
        yaHabiaTerminado={marcha === 'terminada'}
        alTerminar={apuntarQueHaTerminado}
      />
    );
  }
  return <PaginaDeError fallo="enlaceIncompleto" alPulsar={irAEntrar} />;
}
