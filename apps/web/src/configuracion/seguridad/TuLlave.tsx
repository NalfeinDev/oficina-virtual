import { CircleAlert, KeyRound, LifeBuoy, Smartphone } from 'lucide-react';

import { Filas } from '../../compartido/filas/Filas';
import { Grupo } from '../../compartido/filas/Grupo';
import {
  contarLosQueQuedan,
  quedanPocosCodigos,
} from '../../compartido/segundo-factor/contar-codigos';
import { useSesion } from '../../funcionalidades/sesion/sesion.consultas';
import { CambioHecho } from './CambioHecho';
import { FilaDeCambio } from './FilaDeCambio';

export function TuLlave() {
  const { data: sesion } = useSesion();

  return (
    <Grupo titulo="Tu llave" descripcion="Lo que te hace falta para entrar.">
      <CambioHecho />
      <Filas>
        <FilaDeCambio cambio="contrasena" icono={KeyRound} nombre="Contraseña" accion="Cambiar" />
        <FilaDeCambio
          cambio="movil"
          icono={Smartphone}
          nombre="Código del móvil"
          accion="Cambiar"
        />
        <FilaDeCambio
          cambio="codigos"
          icono={LifeBuoy}
          nombre="Códigos de recuperación"
          detalle={sesion && <LosQueQuedan quedan={sesion.quedanCodigosDeRecuperacion} />}
          accion="Crear"
        />
      </Filas>
    </Grupo>
  );
}

function LosQueQuedan({ quedan }: { quedan: number }) {
  return (
    <>
      {quedanPocosCodigos(quedan) && (
        <CircleAlert aria-hidden className="mr-1 inline size-4 align-text-bottom text-peligro" />
      )}
      {contarLosQueQuedan(quedan)}
    </>
  );
}
