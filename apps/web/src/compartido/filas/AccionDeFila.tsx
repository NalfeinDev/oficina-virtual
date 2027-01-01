import { Button } from '../interfaz/button';

interface PropiedadesAccionDeFila {
  etiqueta: string;
  alPulsar: () => void;
  children: string;
}

export function AccionDeFila({ etiqueta, alPulsar, children }: PropiedadesAccionDeFila) {
  return (
    <Button variant="fila" size="accion" aria-label={etiqueta} onClick={alPulsar}>
      {children}
    </Button>
  );
}
