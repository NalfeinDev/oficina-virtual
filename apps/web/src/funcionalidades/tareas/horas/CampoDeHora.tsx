import { Autocomplete } from '@base-ui/react/autocomplete';
import { useState } from 'react';

import { leerHoraEscrita } from '../../../compartido/fechas/horas';

const HORA_AL_ABRIR = '09:00';
const ESCRIBELA_ASI = 'Escríbela así: 17:30.';

export interface OpcionDeHora {
  hora: string;
  texto: string;
}

interface PropiedadesCampoDeHora {
  etiqueta: string;
  detalle?: string | undefined;
  hora: string | undefined;
  opciones: OpcionDeHora[];
  empiezaConFoco?: boolean;
  revisar?: (hora: string) => string | undefined;
  alElegir: (hora: string | undefined) => void;
}

export function CampoDeHora({
  etiqueta,
  detalle,
  hora = '',
  opciones,
  empiezaConFoco = false,
  revisar,
  alElegir,
}: PropiedadesCampoDeHora) {
  const [escrito, setEscrito] = useState<string>();
  const [error, setError] = useState<string>();
  const [estaAbierta, setEstaAbierta] = useState(false);
  const texto = escrito ?? hora;

  const confirmar = (nuevo: string) => {
    const leida = leerHoraEscrita(nuevo);
    const fallo = nuevo.trim() && (leida ? revisar?.(leida) : ESCRIBELA_ASI);
    setError(fallo || undefined);
    if (fallo) return;
    setEscrito(undefined);
    if ((leida ?? '') !== hora) alElegir(leida);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Autocomplete.Root
        items={opciones}
        itemToStringValue={(opcion: OpcionDeHora) => opcion.hora}
        filter={escrito === undefined ? null : empiezaPor}
        openOnInputClick
        open={estaAbierta}
        onOpenChange={setEstaAbierta}
        value={texto}
        onValueChange={(nuevo, { reason }) => {
          if (reason === 'item-press') confirmar(nuevo);
          else setEscrito(nuevo);
        }}
      >
        <label className="flex flex-col gap-2 text-base leading-6 font-bold">
          <span>
            {etiqueta}
            {detalle && (
              <span aria-hidden className="pl-2 text-sm font-normal text-tinta-suave">
                {detalle}
              </span>
            )}
          </span>
          <Autocomplete.Input
            inputMode="numeric"
            placeholder="17:30"
            aria-invalid={error !== undefined}
            ref={empiezaConFoco ? enfocar : undefined}
            className="min-h-toque w-full rounded-medio border border-borde-campo bg-campo px-4 text-base font-normal outline-principal placeholder:text-tinta-suave focus-visible:border-principal focus-visible:outline-3 focus-visible:-outline-offset-3 aria-invalid:border-peligro"
            onBlur={() => escrito !== undefined && confirmar(escrito)}
            onKeyDown={(evento) => {
              if (evento.key === 'Escape' && !estaAbierta) {
                evento.preventBaseUIHandler();
                setEscrito(undefined);
              }
              if (evento.key !== 'Enter' || evento.defaultPrevented) return;
              evento.preventDefault();
              confirmar(texto);
            }}
          />
        </label>
        <Autocomplete.Portal>
          <Autocomplete.Positioner sideOffset={4} className="z-50 outline-none">
            <Autocomplete.Popup
              data-slot="globo"
              className="sobre-cristal barra-fina max-h-56 min-w-(--anchor-width) overflow-y-auto overscroll-contain rounded-medio bg-superficie p-1 text-base text-tinta shadow-superficie data-empty:hidden dark:scheme-dark"
            >
              <Autocomplete.List>
                {(opcion: OpcionDeHora) => (
                  <Autocomplete.Item
                    key={opcion.hora}
                    value={opcion}
                    ref={opcion.hora === (hora || HORA_AL_ABRIR) ? dejarALaVista : undefined}
                    className="flex min-h-11 cursor-pointer items-center rounded-pequenio px-4 whitespace-nowrap data-highlighted:bg-principal-suave"
                  >
                    {opcion.texto}
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
      <p role="alert" className="text-sm text-peligro empty:hidden">
        {error}
      </p>
    </div>
  );
}

function empiezaPor({ hora }: OpcionDeHora, escrito: string): boolean {
  const buscado = escrito.replaceAll(/\D/g, '');
  return [hora, hora.replace(/^0/, '')].some((una) => una.replace(':', '').startsWith(buscado));
}

function enfocar(campo: HTMLInputElement | null) {
  campo?.focus();
}

function dejarALaVista(opcion: HTMLElement | null) {
  const lista = opcion?.closest('[data-slot="globo"]');
  if (opcion && lista) lista.scrollTop = opcion.offsetTop - lista.clientHeight / 2;
}
