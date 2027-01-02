import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { cn } from 'cn';

import { ConEsqueleto } from '../compartido/esqueletos/ConEsqueleto';
import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { Sheet, SheetContent } from '../compartido/interfaz/sheet';
import { BotonDeApuntar } from '../funcionalidades/tareas/apuntar/BotonDeApuntar';
import { PanelAparte } from '../funcionalidades/tareas/aparte';
import { EsqueletoDelPanel } from '../funcionalidades/tareas/esqueletos/EsqueletoDelPanel';
import { useHayFicha } from '../funcionalidades/tareas/useFicha';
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
        className={cn(
          'sobre-cristal dark:scheme-dark lateral:w-ancho-panel',
          hayFicha && 'lateral:min-h-[min(40rem,calc(100dvh-2rem))]',
        )}
      >
        {departamento && (
          <>
            <div inert={hayFicha}>
              <CabeceraDelPanel departamento={departamento} />
            </div>
            <div
              key={departamento}
              className="barra-fina min-h-0 grow overflow-y-auto overscroll-contain transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <LimiteDeError
                renderAlternativa={(reintentar) => (
                  <PantallaDeError fallo="despacho" alPulsar={reintentar} />
                )}
              >
                <ConEsqueleto esqueleto={<EsqueletoDelPanel departamento={departamento} />}>
                  <PanelAparte departamento={departamento} alApuntar={alApuntar} />
                </ConEsqueleto>
              </LimiteDeError>
            </div>
            <div inert={hayFicha} className="flex shrink-0 justify-end px-4 py-2 lateral:hidden">
              <BotonDeApuntar alPulsar={alApuntar} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
