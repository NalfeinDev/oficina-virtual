import { Button } from '../interfaz/button';

interface PropiedadesFilaDeAccion {
  estaCargando?: boolean;
  alPulsar: () => void;
  children: string;
}

export function FilaDeAccion({ estaCargando, alPulsar, children }: PropiedadesFilaDeAccion) {
  return (
    <Button variant="fila" size="fila" estaCargando={estaCargando ?? false} onClick={alPulsar}>
      {children}
    </Button>
  );
}
