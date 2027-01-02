import { Autocomplete } from '@base-ui/react/autocomplete';
import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';

import { MEDIO_DIA, sumarMinutos } from '../../../compartido/fechas/horas';
import { FLOTA } from '../../../compartido/interfaz/flota';

const HORA_AL_ABRIR = '09:00';
const PX_DE_SEPARACION = 8;

interface PropiedadesCampoDeHora {
  etiqueta: string;
  hora: string | undefined;
  horas: string[];
  estaMal: boolean;
  alElegir: (hora: string) => void;
  alEscribir: (texto: string) => boolean;
  alSalir: () => void;
}

export function CampoDeHora({
  etiqueta,
  hora = '',
  horas,
  estaMal,
  alElegir,
  alEscribir,
  alSalir,
}: PropiedadesCampoDeHora) {
  const campo = useRef<HTMLInputElement>(null);
  const [escrito, setEscrito] = useState<string>();
  const [estaAbierta, setEstaAbierta] = useState(true);
  useEffect(() => campo.current?.select(), []);
  const confirmar = () => {
    if (escrito === undefined || escrito.trim() === hora || alEscribir(escrito.trim())) alSalir();
  };
  const centrada = horas.includes(hora || HORA_AL_ABRIR) ? hora || HORA_AL_ABRIR : horas[0];

  return (
    <Autocomplete.Root
      items={horas}
      filter={escrito === undefined ? null : empiezaPor}
      openOnInputClick
      open={estaAbierta}
      onOpenChange={setEstaAbierta}
      value={escrito ?? hora}
      onValueChange={(nuevo, { reason }) => {
        if (reason === 'item-press') alElegir(nuevo);
        else setEscrito(nuevo);
      }}
    >
      <Autocomplete.Input
        ref={campo}
        aria-label={etiqueta}
        inputMode="numeric"
        placeholder="17:30"
        aria-invalid={estaMal}
        className="h-11 w-16 rounded-pequenio border border-borde-campo bg-campo text-center text-base tabular-nums outline-principal placeholder:text-ejemplo focus-visible:border-principal focus-visible:outline-3 focus-visible:-outline-offset-3 aria-invalid:border-peligro"
        onBlur={({ relatedTarget }) => {
          if (!relatedTarget?.closest('[data-slot="globo"]')) confirmar();
        }}
        onKeyDown={(evento) => {
          if (evento.key === 'Escape') {
            evento.stopPropagation();
            if (!estaAbierta) alSalir();
          }
          if (evento.key !== 'Enter' || evento.defaultPrevented) return;
          evento.preventDefault();
          confirmar();
        }}
      />
      <Autocomplete.Portal>
        <Autocomplete.Positioner
          sideOffset={PX_DE_SEPARACION}
          collisionPadding={PX_DE_SEPARACION}
          className="z-50 outline-none"
        >
          <Autocomplete.Popup
            data-slot="globo"
            className={cn(FLOTA, 'w-24 overflow-hidden data-empty:hidden')}
          >
            <Autocomplete.List className="barra-fina relative max-h-57 overflow-y-auto overscroll-contain p-1">
              {(opcion: string) => (
                <Autocomplete.Item
                  key={opcion}
                  value={opcion}
                  ref={opcion === centrada ? centrar : undefined}
                  data-elegida={opcion === hora || undefined}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-minimo tabular-nums data-highlighted:bg-principal/15 data-elegida:bg-principal data-elegida:text-superficie"
                >
                  {opcion}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

function empiezaPor(hora: string, escrito: string): boolean {
  const buscado = escrito.replaceAll(/\D/g, '');
  const formas = [hora, hora.replace(/^0/, '')];
  const deTarde = sumarMinutos(hora, MEDIO_DIA).replace(/^0/, '');
  if (hora >= '13:00') formas.push(deTarde);
  return formas.some((una) => una.replace(':', '').startsWith(buscado));
}

function centrar(opcion: HTMLElement | null) {
  const lista = opcion?.closest('[role="listbox"]');
  if (!opcion || !lista) return;
  lista.scrollTop = opcion.offsetTop - (lista.clientHeight - opcion.offsetHeight) / 2;
}
