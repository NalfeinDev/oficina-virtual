import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { BotonDeCopiar } from '../../compartido/copiar/BotonDeCopiar';
import { Button } from '../../compartido/interfaz/button';
import { Desplegable } from '../../compartido/interfaz/Desplegable';
import { ApartadoDelPaso } from './ApartadoDelPaso';
import { prepararEnlaceDeApple, separarEnGrupos } from './clave-del-codigo';
import { CodigoQr } from './CodigoQr';
import type { Dispositivo } from './dispositivo';

const EN_EL_MOVIL = {
  apple: {
    linea: 'Toca el botón y elige la contraseña que acabas de guardar.',
    boton: 'Añadir a Contraseñas',
  },
  android: {
    linea: 'Con Google Authenticator u otra. Si no se abre nada, copia la clave.',
    boton: 'Abrir mi aplicación de códigos',
  },
} as const;

interface PropiedadesAnadirAlMovil {
  secretoNuevo: SecretoNuevo;
  dispositivo: Dispositivo;
}

export function AnadirAlMovil({ secretoNuevo, dispositivo }: PropiedadesAnadirAlMovil) {
  const { secreto, direccion } = secretoNuevo;

  if (dispositivo === 'ordenador') {
    return (
      <>
        <ApartadoDelPaso
          titulo="1. Escanéalo"
          linea="Con Contraseñas en el iPhone o Google Authenticator."
          className="lateral:col-start-1 lateral:row-start-1"
        >
          <CodigoQr direccion={direccion} />
        </ApartadoDelPaso>
        <div className="lateral:col-start-1 lateral:row-start-2">
          <Desplegable etiqueta="No puedo escanearlo">
            <ClaveParaCopiar secreto={secreto} />
          </Desplegable>
        </div>
      </>
    );
  }

  const { linea, boton } = EN_EL_MOVIL[dispositivo];

  return (
    <ApartadoDelPaso
      titulo="1. Ábrelo en tu aplicación"
      linea={linea}
      className="lateral:col-start-1 lateral:row-start-1"
    >
      <Button
        nativeButton={false}
        render={
          <a href={dispositivo === 'apple' ? prepararEnlaceDeApple(direccion) : direccion}>
            {boton}
          </a>
        }
      />
      <ClaveParaCopiar secreto={secreto} />
      <Desplegable etiqueta="Ver el QR para otro móvil">
        <CodigoQr direccion={direccion} />
      </Desplegable>
    </ApartadoDelPaso>
  );
}

function ClaveParaCopiar({ secreto }: { secreto: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <code className="block text-lg text-balance break-words select-all">
        {separarEnGrupos(secreto)}
      </code>
      <BotonDeCopiar texto={secreto} etiqueta="Copiar la clave" />
    </div>
  );
}
