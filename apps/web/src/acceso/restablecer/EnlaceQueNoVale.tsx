import { useNavigate } from 'react-router';

import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { Button } from '../../compartido/interfaz/button';

export function EnlaceQueNoVale() {
  const navegar = useNavigate();
  const irA = (destino: '/entrar' | '/contrasena-olvidada') => () =>
    void navegar(destino, { replace: true });

  return (
    <PaginaDeError fallo="enlaceQueNoVale" alPulsar={irA('/entrar')}>
      <Button variant="suave" onClick={irA('/contrasena-olvidada')}>
        Pedir otro enlace
      </Button>
    </PaginaDeError>
  );
}
