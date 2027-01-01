import { CODIGOS_DE_RECUPERACION } from '@oficina/contratos/acceso/segundo-factor';
import { CircleAlert, KeyRound, LifeBuoy, Smartphone } from 'lucide-react';

import { quedanPocosCodigos } from '../../compartido/segundo-factor/contar-codigos';
import { useSesion } from '../../funcionalidades/sesion/sesion.consultas';
import { CambioHecho } from './CambioHecho';
import { FilaDeCambio } from './FilaDeCambio';
import { Filas, Grupo } from './Grupo';

export function TuLlave() {
  const { data: sesion } = useSesion();
  const quedan = sesion?.quedanCodigosDeRecuperacion;

  return (
    <Grupo titulo="Tu llave">
      <CambioHecho />
      <Filas>
        <FilaDeCambio cambio="contrasena" icono={KeyRound} titulo="Contraseña" />
        <FilaDeCambio cambio="movil" icono={Smartphone} titulo="Código del móvil" />
        <FilaDeCambio
          cambio="codigos"
          icono={LifeBuoy}
          titulo="Códigos de recuperación"
          estado={quedan === undefined ? undefined : `${quedan} de ${CODIGOS_DE_RECUPERACION}`}
          aviso={
            quedan !== undefined && quedanPocosCodigos(quedan) && <QuedanPocos quedan={quedan} />
          }
        />
      </Filas>
    </Grupo>
  );
}

function QuedanPocos({ quedan }: { quedan: number }) {
  return (
    <span className="flex gap-2">
      <CircleAlert aria-hidden className="h-lh w-4 shrink-0" />
      {quedan === 0
        ? 'Sin ellos, si pierdes el móvil no podrás entrar. Crea otros ahora.'
        : 'Crea otros antes de que se acaben.'}
    </span>
  );
}
