import { describirFallo } from '../../compartido/api/contar-fallos';
import { BotonConEspera } from '../../compartido/errores/BotonConEspera';
import { Button } from '../../compartido/interfaz/button';

interface PropiedadesBotonDeEntrar {
  estaEnviando: boolean;
  error: Error | null;
  olvidarError: () => void;
}

export function BotonDeEntrar({ estaEnviando, error, olvidarError }: PropiedadesBotonDeEntrar) {
  const { esperaEnSegundos } = describirFallo(error);
  if (esperaEnSegundos) {
    return (
      <BotonConEspera
        texto="Volver a probar"
        esperaEnSegundos={esperaEnSegundos}
        alPulsar={olvidarError}
      />
    );
  }

  return (
    <Button type="submit" estaCargando={estaEnviando}>
      {estaEnviando ? 'Comprobando…' : 'Entrar'}
    </Button>
  );
}
