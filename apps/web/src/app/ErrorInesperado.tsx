import { useLocation, useNavigate, useRouteError } from 'react-router';

import { PaginaDeError } from '../compartido/errores/PaginaDeError';
import { TrozoSinTraer } from '../compartido/trozos/traer-trozo';

export function ErrorInesperado() {
  const error = useRouteError();
  const ubicacion = useLocation();
  const navegar = useNavigate();

  if (error instanceof TrozoSinTraer && error.motivo === 'sinConexion') {
    const volverAPedirlo = () => {
      error.olvidar();
      void navegar(ubicacion, { replace: true, state: ubicacion.state });
    };
    return <PaginaDeError fallo="sinConexion" alPulsar={volverAPedirlo} />;
  }
  return <PaginaDeError fallo="inesperado" alPulsar={() => location.reload()} />;
}
