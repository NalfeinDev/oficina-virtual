import { CircleAlert } from 'lucide-react';

import {
  contarCodigos,
  quedanPocosCodigos,
} from '../../../compartido/segundo-factor/contar-codigos';
import { useSesion } from '../../../funcionalidades/sesion/sesion.consultas';
import { BloqueDeCambio } from '../BloqueDeCambio';

export function Codigos() {
  const { data: sesion } = useSesion();

  return (
    <BloqueDeCambio
      cambio="codigos"
      titulo="Códigos de recuperación"
      explicacion="Para entrar si un día no tienes el móvil. ¿No los guardaste? Crea otros."
      boton="Crear códigos nuevos"
      alHacerlo="Ya tienes códigos nuevos. Los de antes no valen."
    >
      {sesion && <CuantosQuedan quedan={sesion.quedanCodigosDeRecuperacion} />}
    </BloqueDeCambio>
  );
}

function CuantosQuedan({ quedan }: { quedan: number }) {
  if (!quedanPocosCodigos(quedan)) return <p className="text-base">{contarCodigos(quedan)}</p>;

  return (
    <p className="flex gap-2 text-base leading-6 font-bold">
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      {contarCodigos(quedan)}{' '}
      {quedan === 0
        ? 'Sin ellos, si pierdes el móvil no podrás entrar. Crea otros ahora.'
        : 'Crea otros antes de que se acaben.'}
    </p>
  );
}
