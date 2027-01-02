import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';

import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';
import { Sheet, SheetContent } from '../compartido/interfaz/sheet';
import { CabeceraDelPanel } from './CabeceraDelPanel';
import { EnObras } from './EnObras';
import { TiradorDelPanel } from './TiradorDelPanel';
import { usePanelDeDepartamento } from './usePanelDeDepartamento';
import { useSubirElPanel } from './useSubirElPanel';

interface PropiedadesPanelDeDepartamento {
  elegido: Departamento | undefined;
  alCerrar: () => void;
}

export function PanelDeDepartamento({ elegido, alCerrar }: PropiedadesPanelDeDepartamento) {
  const { departamento, panel, focoAlAbrir, focoAlCerrar } = usePanelDeDepartamento(elegido);
  const { contenido, estaSubido, altoAlArrastrar, hayTirador, tirador } = useSubirElPanel(
    panel,
    elegido,
  );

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
        style={
          altoAlArrastrar === undefined
            ? undefined
            : { maxHeight: `min(${altoAlArrastrar}px, 100dvh - 2rem)` }
        }
        initialFocus={focoAlAbrir}
        finalFocus={focoAlCerrar}
        className={cn(
          'md:h-alto-panel md:max-h-none lateral:h-auto lateral:max-h-[calc(100dvh-2rem)] lateral:w-ancho-panel',
          estaSubido ? 'max-h-[calc(100dvh-2rem)]' : 'max-h-alto-panel',
          altoAlArrastrar !== undefined && 'transition-none',
        )}
      >
        {departamento && (
          <>
            <CabeceraDelPanel
              departamento={departamento}
              tirador={hayTirador && <TiradorDelPanel estaSubido={estaSubido} {...tirador} />}
            />
            <div
              key={departamento}
              ref={contenido}
              className="barra-fina my-2 mr-1 md:my-0 md:mr-0 min-h-0 overflow-y-auto overscroll-contain transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <div>
                <LimiteDeError
                  renderAlternativa={(reintentar) => (
                    <PantallaDeError fallo="despacho" alPulsar={reintentar} />
                  )}
                >
                  <EnObras departamento={departamento} />
                </LimiteDeError>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
