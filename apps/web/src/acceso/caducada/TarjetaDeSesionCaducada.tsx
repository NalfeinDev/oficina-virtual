import { useId, useState } from 'react';

import { CapaSobreLaOficina } from '../../compartido/composicion/CapaSobreLaOficina';
import { FALLOS } from '../../compartido/errores/fallos';
import { AvisoDeQueSePierde } from './AvisoDeQueSePierde';
import { MarcoDeSesionCaducada } from './MarcoDeSesionCaducada';
import { VolverConElCodigo } from './VolverConElCodigo';
import { VolverConLaContrasena } from './VolverConLaContrasena';

interface PropiedadesTarjetaDeSesionCaducada {
  correo: string;
  alEntrar: () => void;
  alNoSerElla: () => void;
}

type Paso = 'contrasena' | 'codigo' | 'otraPersona';

export function TarjetaDeSesionCaducada({
  correo,
  alEntrar,
  alNoSerElla,
}: PropiedadesTarjetaDeSesionCaducada) {
  const titulo = useId();
  const [paso, setPaso] = useState<Paso>('contrasena');
  const [haCaducadoElPaso, setHaCaducadoElPaso] = useState(false);

  const volverALaContrasena = (porqueHaCaducado: boolean) => {
    setHaCaducadoElPaso(porqueHaCaducado);
    setPaso('contrasena');
  };

  return (
    <CapaSobreLaOficina tituladaPor={titulo}>
      <MarcoDeSesionCaducada
        titulo={<h2 id={titulo}>{FALLOS.sesionCaducada.explicacion}</h2>}
        escondeElTitulo={paso !== 'contrasena'}
      >
        {paso === 'contrasena' && (
          <VolverConLaContrasena
            correo={correo}
            haCaducadoElPaso={haCaducadoElPaso}
            irAlCodigo={() => setPaso('codigo')}
            alEntrar={alEntrar}
            alNoSerElla={() => setPaso('otraPersona')}
          />
        )}
        {paso === 'codigo' && (
          <VolverConElCodigo
            alEntrar={alEntrar}
            alGastarUnCodigo={alEntrar}
            alCaducar={() => volverALaContrasena(true)}
            alVolver={() => volverALaContrasena(false)}
          />
        )}
        {paso === 'otraPersona' && (
          <AvisoDeQueSePierde alSalir={alNoSerElla} alVolver={() => volverALaContrasena(false)} />
        )}
      </MarcoDeSesionCaducada>
    </CapaSobreLaOficina>
  );
}
