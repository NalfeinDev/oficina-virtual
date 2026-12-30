import { useNavigate } from 'react-router';

import { PaginaDeError } from '../compartido/errores/PaginaDeError';

export function PaginaQueNoExiste() {
  const navegar = useNavigate();

  return <PaginaDeError fallo="paginaQueNoExiste" alPulsar={() => void navegar('/')} />;
}
