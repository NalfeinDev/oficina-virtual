import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { Sheet, SheetContent } from '../compartido/interfaz/sheet';
import { CabeceraDelPanel } from './CabeceraDelPanel';
import { EnObras } from './EnObras';
import { usePanelDeDepartamento } from './usePanelDeDepartamento';

interface PropiedadesPanelDeDepartamento {
  elegido: Departamento | undefined;
  alCerrar: () => void;
}

export function PanelDeDepartamento({ elegido, alCerrar }: PropiedadesPanelDeDepartamento) {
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
        className="h-alto-panel lateral:h-auto lateral:w-ancho-panel"
      >
        {departamento && (
          <>
            <CabeceraDelPanel departamento={departamento} />
            <div
              key={departamento}
              className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <LimiteDeError
                renderAlternativa={(reintentar) => (
                  <PantallaDeError fallo="despacho" agente={departamento} alPulsar={reintentar} />
                )}
              >
                <EnObras departamento={departamento} />
              </LimiteDeError>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
