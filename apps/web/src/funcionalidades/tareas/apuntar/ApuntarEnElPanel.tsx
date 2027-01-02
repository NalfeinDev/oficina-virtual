import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { Plus } from 'lucide-react';
import { useRef } from 'react';

import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { CampoDeApuntar } from './CampoDeApuntar';
import { LoEntendido } from './LoEntendido';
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
  const { frase, nueva, ahora, hoy, ultima } = apuntado;
  const invitacion = `Apunta algo para ${redactarParaCuando(dia, hoy)}`;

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
      <CampoDeApuntar
        ref={campo}
        etiqueta={invitacion}
        placeholder={invitacion}
        value={frase}
        faltaElTexto={apuntado.faltaElTexto}
        alEscribir={(escrito) => {
          apuntado.olvidarLaUltima();
          apuntado.escribir(escrito);
        }}
        boton={
          frase && (
            <Button type="submit" variant="suave" size="enCampo" aria-label="Apuntarlo">
              <Plus aria-hidden className="size-5" />
            </Button>
          )
        }
      />
      {frase && <LoEntendido nueva={nueva} hoy={hoy} alCorregir={apuntado.corregir} />}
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
