import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { Desplegable } from '../interfaz/Desplegable';
import { ApartadoDelPaso } from './ApartadoDelPaso';
import { ClaveParaCopiar } from './ClaveParaCopiar';
import { CodigoQr } from './CodigoQr';

export function EscanearElCodigo({ secreto, direccion }: SecretoNuevo) {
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
