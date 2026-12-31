import { useNavigate } from 'react-router';

import { PaginaDeError } from '../compartido/errores/PaginaDeError';

export function PaginaContrasenaOlvidada() {
  const navegar = useNavigate();

  return <PaginaDeError fallo="recuperarEnObras" alPulsar={() => void navegar('/entrar')} />;
}
