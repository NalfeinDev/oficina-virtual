import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { Button } from '../interfaz/button';
import { Desplegable } from '../interfaz/Desplegable';
import { prepararEnlaceDeApple } from './clave-del-codigo';
import { ClaveParaCopiar } from './ClaveParaCopiar';
import { CodigoQr } from './CodigoQr';
import type { Movil } from './dispositivo';

const EN_EL_MOVIL = {
  apple: {
    linea: 'Toca el botón y elige la contraseña que acabas de guardar.',
    boton: 'Añadir a Contraseñas',
    prepararEnlace: prepararEnlaceDeApple,
  },
  android: {
    linea: 'Con Google Authenticator u otra. Si no se abre nada, copia la clave.',
    boton: 'Abrir mi aplicación de códigos',
    prepararEnlace: (direccion: string) => direccion,
  },
} as const;

interface PropiedadesAnadirAlMovil {
  secretoNuevo: SecretoNuevo;
  movil: Movil;
}

export function AnadirAlMovil({ secretoNuevo, movil }: PropiedadesAnadirAlMovil) {
  const { secreto, direccion } = secretoNuevo;
  const { linea, boton, prepararEnlace } = EN_EL_MOVIL[movil];

  return (
    <>
      <p className="text-base leading-6 text-tinta-suave">{linea}</p>
      <Button
        variant="flotante"
        nativeButton={false}
        render={<a href={prepararEnlace(direccion)}>{boton}</a>}
      />
      <ClaveParaCopiar secreto={secreto} />
      <Desplegable etiqueta="Ver el QR para otro móvil">
        <CodigoQr direccion={direccion} />
      </Desplegable>
    </>
  );
}
