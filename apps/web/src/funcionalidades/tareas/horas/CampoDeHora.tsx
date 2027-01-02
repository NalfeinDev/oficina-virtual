import { Autocomplete } from '@base-ui/react/autocomplete';
import { useState } from 'react';

const HORA_AL_ABRIR = '09:00';

export interface OpcionDeHora {
  hora: string;
  texto: string;
}

interface PropiedadesCampoDeHora {
  etiqueta: string;
  hora: string | undefined;
  opciones: OpcionDeHora[];
  estaMal: boolean;
  sePuede?: boolean;
  alElegir: (hora: string) => void;
  alEscribir: (texto: string) => boolean;
}

export function CampoDeHora({
  etiqueta,
  hora = '',
  opciones,
  estaMal,
  sePuede = true,
  alElegir,
  alEscribir,
}: PropiedadesCampoDeHora) {
  const [escrito, setEscrito] = useState<string>();
  const [estaAbierta, setEstaAbierta] = useState(false);
  const confirmar = () => {
    if (escrito === undefined) return;
    if (escrito.trim() === hora || alEscribir(escrito.trim())) setEscrito(undefined);
  };

  return (
    <Autocomplete.Root
      items={opciones}
      itemToStringValue={(opcion: OpcionDeHora) => opcion.hora}
      filter={escrito === undefined ? null : empiezaPor}
      disabled={!sePuede}
      openOnInputClick
      open={estaAbierta}
      onOpenChange={setEstaAbierta}
      value={escrito ?? hora}
      onValueChange={(nuevo, { reason }) => {
        if (reason !== 'item-press') {
          setEscrito(nuevo);
          return;
        }
        setEscrito(undefined);
        alElegir(nuevo);
      }}
    >
      <Autocomplete.Input
        aria-label={etiqueta}
        inputMode="numeric"
        placeholder="–"
        aria-invalid={estaMal}
        className="h-11 w-16 rounded-pequenio border border-borde-campo bg-campo text-center text-base tabular-nums outline-principal placeholder:text-tinta-suave focus-visible:border-principal focus-visible:outline-3 focus-visible:-outline-offset-3 disabled:opacity-60 aria-invalid:border-peligro"
        onBlur={confirmar}
        onKeyDown={(evento) => {
          if (evento.key === 'Escape' && !estaAbierta) {
            evento.preventBaseUIHandler();
            if (escrito !== undefined) evento.stopPropagation();
            setEscrito(undefined);
          }
          if (evento.key !== 'Enter' || evento.defaultPrevented) return;
          evento.preventDefault();
          confirmar();
        }}
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={4} align="start" className="z-50 outline-none">
          <Autocomplete.Popup
            data-slot="globo"
            className="sobre-cristal barra-fina max-h-48 min-w-(--anchor-width) overflow-y-auto overscroll-contain rounded-pequenio bg-superficie p-1 text-base text-tinta shadow-superficie data-empty:hidden dark:border dark:border-filo dark:scheme-dark"
          >
            <Autocomplete.List>
              {(opcion: OpcionDeHora) => (
                <Autocomplete.Item
                  key={opcion.hora}
                  value={opcion}
                  ref={opcion.hora === (hora || HORA_AL_ABRIR) ? dejarALaVista : undefined}
                  className="flex min-h-11 cursor-pointer items-center rounded-minimo px-2 whitespace-nowrap tabular-nums data-highlighted:bg-principal-suave"
                >
                  {opcion.texto}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

function empiezaPor({ hora }: OpcionDeHora, escrito: string): boolean {
  const buscado = escrito.replaceAll(/\D/g, '');
  return [hora, hora.replace(/^0/, '')].some((una) => una.replace(':', '').startsWith(buscado));
}

function dejarALaVista(opcion: HTMLElement | null) {
  const lista = opcion?.closest('[data-slot="globo"]');
  if (opcion && lista) lista.scrollTop = opcion.offsetTop - lista.clientHeight / 2;
}
