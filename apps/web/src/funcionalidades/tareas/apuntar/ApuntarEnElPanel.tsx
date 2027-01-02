import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useRef } from 'react';

import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import { CajaDeApuntar } from './CajaDeApuntar';
import { UltimaApuntada } from './UltimaApuntada';
import { useApuntar } from './useApuntar';

interface PropiedadesApuntarEnElPanel {
  departamento: Departamento;
  dia: string;
  esSoloDeAqui: boolean;
}

export function ApuntarEnElPanel({ departamento, dia, esSoloDeAqui }: PropiedadesApuntarEnElPanel) {
  const campo = useRef<HTMLInputElement>(null);
  const sitio = useRef<HTMLDivElement>(null);
  const apuntado = useApuntar({ departamento, dia, esSoloDeAqui });
  const { frase, descripcion, faltaElTexto, ultima } = apuntado;
  const invitacion = `Apunta algo para ${redactarParaCuando(dia, apuntado.hoy)}`;

  return (
    <div ref={sitio} className="shrink-0">
      <CajaDeApuntar
        campo={campo}
        apuntado={apuntado}
        etiqueta={invitacion}
        ejemplo={invitacion}
        estaAbierta={frase !== '' || descripcion !== '' || faltaElTexto}
        className="rounded-medio"
        alEscribir={apuntado.olvidarLaUltima}
      />
      {ultima && (
        <UltimaApuntada
          key={ultima.id}
          ultima={ultima}
          junto={sitio}
          alAcabar={apuntado.olvidarLaUltima}
          ahora={apuntado.ahora}
          alDeshacer={apuntado.deshacer}
          alCambiarLaHora={apuntado.cambiarLaHora}
        />
      )}
    </div>
  );
}
