import { PaginaDeError } from '../compartido/errores/PaginaDeError';

export function ErrorInesperado() {
  return <PaginaDeError fallo="inesperado" alPulsar={() => location.reload()} />;
}
