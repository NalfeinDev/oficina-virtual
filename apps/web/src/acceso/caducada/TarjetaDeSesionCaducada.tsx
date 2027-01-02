import { cn } from 'cn';
import { useId, useState } from 'react';

import { CapaSobreLaOficina } from '../../compartido/composicion/CapaSobreLaOficina';
import { TarjetaConPersonaje } from '../../compartido/composicion/TarjetaConPersonaje';
import { FALLOS } from '../../compartido/errores/fallos';
import { Escena } from '../../compartido/ilustraciones/Escena';
import { AvisoDeQueSePierde } from './AvisoDeQueSePierde';
import { VolverConElCodigo } from './VolverConElCodigo';
import { VolverConLaContrasena } from './VolverConLaContrasena';

const { escena, frase, explicacion } = FALLOS.sesionCaducada;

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
      <TarjetaConPersonaje
        esDeCristal
        personaje={<Escena nombre={escena} />}
        className="min-h-svh grid-rows-[repeat(2,min(8rem,15svh))_auto] p-margen md:h-dvh md:min-h-0 md:grid-rows-[repeat(2,minmax(0,min(8rem,15dvh)))_auto]"
      >
        <div className="mb-4 text-center">
          <p className="text-xl leading-7 font-extrabold md:text-balance lateral:text-2xl lateral:leading-8">
            {frase}
          </p>
          <h2
            id={titulo}
            className={cn(
              'mt-2 text-base leading-6 text-tinta-suave md:text-balance',
              paso !== 'contrasena' && 'sr-only',
            )}
          >
            {explicacion}
          </h2>
        </div>
        <div className="flex flex-col gap-4">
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
            <VolverConElCodigo alEntrar={alEntrar} volverALaContrasena={volverALaContrasena} />
          )}
          {paso === 'otraPersona' && (
            <AvisoDeQueSePierde alSalir={alNoSerElla} alVolver={() => volverALaContrasena(false)} />
          )}
        </div>
      </TarjetaConPersonaje>
    </CapaSobreLaOficina>
  );
}
