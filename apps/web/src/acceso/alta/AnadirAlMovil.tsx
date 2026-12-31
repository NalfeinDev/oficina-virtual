import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { BotonDeCopiar } from '../../compartido/copiar/BotonDeCopiar';
import { Button } from '../../compartido/interfaz/button';
import { prepararEnlaceDeApple, separarEnGrupos } from './clave-del-codigo';
import { CodigoQr } from './CodigoQr';
import { reconocerDispositivo } from './dispositivo';

const TEXTOS = {
  apple: {
    explicacion:
      'Toca el botón y elige la contraseña que acabas de guardar. A partir de ahora, tu iPhone rellenará el código.',
    boton: 'Añadir a Contraseñas',
  },
  android: {
    explicacion:
      'Toca el botón para abrir tu aplicación de códigos, como Google Authenticator. Si no se abre nada, instala una o copia la clave de abajo.',
    boton: 'Abrir mi aplicación de códigos',
  },
  ordenador: {
    explicacion:
      'Abre en el móvil tu aplicación de códigos, como Contraseñas en el iPhone o Google Authenticator, y escanea este dibujo.',
  },
} as const;

export function AnadirAlMovil({ secretoNuevo }: { secretoNuevo: SecretoNuevo }) {
  const { secreto, direccion } = secretoNuevo;
  const dispositivo = reconocerDispositivo(navigator);
  const textos = TEXTOS[dispositivo];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-base leading-6">{textos.explicacion}</p>
      {'boton' in textos ? (
        <Button
          nativeButton={false}
          render={
            <a href={dispositivo === 'apple' ? prepararEnlaceDeApple(direccion) : direccion}>
              {textos.boton}
            </a>
          }
        />
      ) : (
        <CodigoQr direccion={direccion} />
      )}
      <div className="text-base">
        <p id="clave-para-copiar">O copia esta clave y pégala en tu aplicación:</p>
        <code
          aria-labelledby="clave-para-copiar"
          className="block py-1 text-lg break-words select-all"
        >
          {separarEnGrupos(secreto)}
        </code>
        <BotonDeCopiar texto={secreto} etiqueta="Copiar la clave" />
      </div>
    </div>
  );
}
