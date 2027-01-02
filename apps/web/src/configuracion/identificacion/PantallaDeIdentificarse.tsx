import { ArrowLeft } from 'lucide-react';
import { useId, useState } from 'react';

import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../compartido/asomado/useFocoDentro';
import { CapaSobreLaOficina } from '../../compartido/composicion/CapaSobreLaOficina';
import { Tarjeta } from '../../compartido/composicion/Tarjeta';
import { Button } from '../../compartido/interfaz/button';
import { FormularioDeIdentificarse, type Paso } from './FormularioDeIdentificarse';
import { usePantallaEnElHistorial } from './usePantallaEnElHistorial';

interface PropiedadesPantallaDeIdentificarse {
  alTerminar: (seHaIdentificado: boolean) => void;
}

export function PantallaDeIdentificarse({ alTerminar }: PropiedadesPantallaDeIdentificarse) {
  const titulo = useId();
  const cerrar = usePantallaEnElHistorial(alTerminar);
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  const [paso, setPaso] = useState<Paso>('contrasena');
  const cancelar = () => cerrar(false);

  return (
    <CapaSobreLaOficina tituladaPor={titulo} alCancelar={cancelar}>
      <Tarjeta
        asomado={
          <PersonajeAsomado
            personaje="kiro-asomado"
            tapado="kiro-sinmirar"
            debeTaparse={tieneElFoco && paso === 'contrasena'}
          />
        }
      >
        <Button
          variant="suave"
          size="icono"
          aria-label="Volver"
          className="-ml-4"
          onClick={cancelar}
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Button>
        <h2 id={titulo} className="text-2xl leading-8 font-extrabold">
          Confirma que eres tú
        </h2>
        <p className="mt-2 mb-4 text-base leading-6 text-tinta-suave">
          Es un cambio importante: confírmalo.
        </p>
        <FormularioDeIdentificarse
          paso={paso}
          cambiarDePaso={setPaso}
          vigilarElFoco={vigilarElFoco}
          alIdentificarse={() => cerrar(true)}
        />
      </Tarjeta>
    </CapaSobreLaOficina>
  );
}
