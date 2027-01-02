import { Button } from '../interfaz/button';
import { redactarEspera } from './cuenta-atras';
import { useCuentaAtras } from './useCuentaAtras';

interface PropiedadesBotonConEspera {
  texto: string;
  esperaEnSegundos: number;
  alPulsar: () => void;
}

export function BotonConEspera({ texto, esperaEnSegundos, alPulsar }: PropiedadesBotonConEspera) {
  const restantes = useCuentaAtras(esperaEnSegundos);
  const hayQueEsperar = restantes > 0;

  return (
    <>
      {hayQueEsperar && (
        <p role="timer" className="font-bold tabular-nums">
          Faltan {redactarEspera(restantes)}
        </p>
      )}
      <output className="font-bold empty:hidden">{!hayQueEsperar && 'Ya puedes seguir.'}</output>
      <Button disabled={hayQueEsperar} onClick={alPulsar}>
        {texto}
      </Button>
    </>
  );
}
