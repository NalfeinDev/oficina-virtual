import { X } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { LineaDeApuntar } from './LineaDeApuntar';
import { LoQueSeApunta } from './LoQueSeApunta';
import { UltimaApuntada } from './UltimaApuntada';
import type { useApuntar } from './useApuntar';

interface PropiedadesFormularioDeApuntar {
  apuntado: ReturnType<typeof useApuntar>;
  alCerrar: () => void;
}

export function FormularioDeApuntar({ apuntado, alCerrar }: PropiedadesFormularioDeApuntar) {
  const campo = useRef<HTMLInputElement>(null);

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(evento) => {
        evento.preventDefault();
        apuntado.guardar();
        campo.current?.focus();
      }}
    >
      <LoQueSeApunta
        apuntado={apuntado}
        linea={
          <div className="flex items-start">
            <div className="min-w-0 grow">
              <LineaDeApuntar
                ref={campo}
                etiqueta="Qué hay que hacer y cuándo"
                ejemplo="dentista mañana a las 5"
                value={apuntado.frase}
                faltaElTexto={apuntado.faltaElTexto}
                alEscribir={apuntado.escribir}
              />
            </div>
            <Button
              variant="suave"
              size="icono"
              className="-mr-4"
              aria-label="Cerrar"
              onClick={alCerrar}
            >
              <X aria-hidden className="size-5" />
            </Button>
          </div>
        }
      />
      <UltimaApuntada
        ultima={apuntado.ultima}
        ahora={apuntado.ahora}
        alDeshacer={apuntado.deshacer}
        alCambiarLaHora={apuntado.cambiarLaHora}
      />
    </form>
  );
}
