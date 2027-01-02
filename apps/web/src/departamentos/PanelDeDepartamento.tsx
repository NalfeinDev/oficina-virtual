import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { Sheet, SheetContent } from '../compartido/interfaz/sheet';
import { BotonDeApuntar } from '../funcionalidades/tareas/apuntar/BotonDeApuntar';
import { PanelDeTareas } from '../funcionalidades/tareas/PanelDeTareas';
import { CabeceraDelPanel } from './CabeceraDelPanel';
import { usePanelDeDepartamento } from './usePanelDeDepartamento';

interface PropiedadesPanelDeDepartamento {
  elegido: Departamento | undefined;
  alApuntar: () => void;
  alCerrar: () => void;
}

export function PanelDeDepartamento({
  elegido,
  alApuntar,
  alCerrar,
}: PropiedadesPanelDeDepartamento) {
  const { departamento, panel, focoAlAbrir, focoAlCerrar } = usePanelDeDepartamento(elegido);

  return (
    <Sheet
      open={elegido !== undefined}
      modal={false}
      disablePointerDismissal
      onOpenChange={(_, { reason }) => {
        if (reason === 'close-press') alCerrar();
      }}
    >
      <SheetContent
        ref={panel}
        initialFocus={focoAlAbrir}
        finalFocus={focoAlCerrar}
        className="sobre-cristal dark:scheme-dark lateral:w-ancho-panel"
      >
        {departamento && (
          <>
            <CabeceraDelPanel departamento={departamento} />
            <div
              key={departamento}
              className="barra-fina min-h-0 grow overflow-y-auto overscroll-contain transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <LimiteDeError
                renderAlternativa={(reintentar) => (
                  <PantallaDeError fallo="despacho" alPulsar={reintentar} />
                )}
              >
                <PanelDeTareas departamento={departamento} alApuntar={alApuntar} />
              </LimiteDeError>
            </div>
            <div className="flex shrink-0 justify-end px-4 py-2 lateral:hidden">
              <BotonDeApuntar alPulsar={alApuntar} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
