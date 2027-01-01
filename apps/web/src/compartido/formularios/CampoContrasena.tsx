import { Eye, EyeOff } from 'lucide-react';
import { type MouseEvent, useState } from 'react';

import { Button } from '../interfaz/button';
import { Campo, type PropiedadesCampo } from './Campo';

type PropiedadesCampoContrasena = Omit<PropiedadesCampo, 'type' | 'boton'>;

const conservarElFoco = (evento: MouseEvent) => evento.preventDefault();

export function CampoContrasena(propiedades: PropiedadesCampoContrasena) {
  const [seVe, setSeVe] = useState(false);
  const Icono = seVe ? EyeOff : Eye;

  return (
    <Campo
      {...propiedades}
      type={seVe ? 'text' : 'password'}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      boton={
        <Button
          variant="suave"
          size="enCampo"
          aria-label="Ver la contraseña"
          aria-pressed={seVe}
          onMouseDown={conservarElFoco}
          onClick={() => setSeVe(!seVe)}
        >
          <Icono aria-hidden className="size-5" />
        </Button>
      }
    />
  );
}
