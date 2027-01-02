import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { ConEsqueleto } from '../compartido/esqueletos/ConEsqueleto';
import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { Sheet, SheetContent } from '../compartido/interfaz/sheet';
import { PanelAparte } from '../funcionalidades/tareas/aparte';
import { EsqueletoDelPanel } from '../funcionalidades/tareas/esqueletos/EsqueletoDelPanel';
import { useHayFicha } from '../funcionalidades/tareas/useFicha';
import { CabeceraDelPanel } from './CabeceraDelPanel';
import { usePanelDeDepartamento } from './usePanelDeDepartamento';

interface PropiedadesPanelDeDepartamento {
  elegido: Departamento | undefined;
  alCerrar: () => void;
}

export function PanelDeDepartamento({ elegido, alCerrar }: PropiedadesPanelDeDepartamento) {
  const { departamento, panel, focoAlAbrir, focoAlCerrar } = usePanelDeDepartamento(elegido);

  const hayFicha = useHayFicha();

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
            <div inert={hayFicha}>
              <CabeceraDelPanel departamento={departamento} />
            </div>
            <div
              key={departamento}
              className="barra-fina min-h-0 grow overflow-y-auto lateral:flex lateral:flex-col lateral:*:flex lateral:*:shrink-0 lateral:*:grow lateral:*:flex-col overscroll-contain transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <LimiteDeError
                renderAlternativa={(reintentar) => (
                  <PantallaDeError fallo="despacho" alPulsar={reintentar} />
                )}
              >
                <ConEsqueleto esqueleto={<EsqueletoDelPanel departamento={departamento} />}>
                  <PanelAparte departamento={departamento} />
                </ConEsqueleto>
              </LimiteDeError>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
