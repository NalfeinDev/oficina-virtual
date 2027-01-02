import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useRef } from 'react';

import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import { LineaDeApuntar } from './LineaDeApuntar';
import { LoQueSeApunta } from './LoQueSeApunta';
import { UltimaApuntada } from './UltimaApuntada';
import { useApuntar } from './useApuntar';

interface PropiedadesApuntarEnElPanel {
  departamento: Departamento;
  dia: string;
  esSoloDeAqui: boolean;
}

export function ApuntarEnElPanel({ departamento, dia, esSoloDeAqui }: PropiedadesApuntarEnElPanel) {
  const campo = useRef<HTMLInputElement>(null);
  const apuntado = useApuntar({ departamento, dia, esSoloDeAqui });
  const { frase, ahora, hoy, ultima } = apuntado;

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
        enGlobo
        apuntado={apuntado}
        conDetalles={frase !== ''}
        linea={
          <LineaDeApuntar
            ref={campo}
            etiqueta={`Apunta algo para ${redactarParaCuando(dia, hoy)}`}
            ejemplo="dentista a las 5"
            value={frase}
            faltaElTexto={apuntado.faltaElTexto}
            alEscribir={(escrito) => {
              apuntado.olvidarLaUltima();
              apuntado.escribir(escrito);
            }}
          />
        }
      />
      {ultima && (
        <UltimaApuntada
          ultima={ultima}
          ahora={ahora}
          alDeshacer={apuntado.deshacer}
          alCambiarLaHora={apuntado.cambiarLaHora}
        />
      )}
    </form>
  );
}
