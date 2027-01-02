import { cn } from 'cn';
import { type ReactNode, type RefObject, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { TextoQueCrece } from '../ficha/TextoQueCrece';
import { MAXIMO_DE_LA_DESCRIPCION } from '@oficina/contratos/tareas/tarea';
import { Etiquetas } from './Etiquetas';
import { LineaDeApuntar } from './LineaDeApuntar';
import { type DatoQueSeCorrige, SelectorDeDato } from './SelectorDeDato';
import type { useApuntar } from './useApuntar';

interface PropiedadesCajaDeApuntar {
  campo: RefObject<HTMLInputElement | null>;
  apuntado: ReturnType<typeof useApuntar>;
  etiqueta: string;
  ejemplo: string;
  estaAbierta: boolean;
  cara?: ReactNode;
  className: string;
  alAbrir?: () => void;
  alEscribir?: () => void;
}

export function CajaDeApuntar({
  campo,
  apuntado,
  etiqueta,
  ejemplo,
  estaAbierta,
  cara,
  className,
  alAbrir,
  alEscribir,
}: PropiedadesCajaDeApuntar) {
  const formulario = useRef<HTMLFormElement>(null);
  const [dato, setDato] = useState<DatoQueSeCorrige>();
  const volverALasEtiquetas = () => {
    flushSync(() => setDato(undefined));
    formulario.current?.querySelector<HTMLElement>(`[data-dato="${dato}"]`)?.focus();
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc vuelve del selector a las etiquetas
    <form
      ref={formulario}
      noValidate
      data-caja={estaAbierta ? 'abierta' : undefined}
      className={cn(
        'flex shrink-0 flex-col border border-borde-campo bg-superficie p-4 transition-colors focus-within:border-principal motion-reduce:transition-none',
        className,
      )}
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!estaAbierta && alAbrir) {
          alAbrir();
          return;
        }
        setDato(undefined);
        apuntado.guardar();
        campo.current?.focus();
      }}
      onKeyDown={(evento) => {
        if (evento.key !== 'Escape' || !dato) return;
        evento.stopPropagation();
        volverALasEtiquetas();
      }}
    >
      <div className="flex items-center gap-2">
        {cara}
        <div className="min-w-0 grow">
          <LineaDeApuntar
            ref={campo}
            etiqueta={etiqueta}
            ejemplo={ejemplo}
            value={apuntado.frase}
            {...(alAbrir && { onClick: alAbrir })}
            faltaElTexto={estaAbierta && apuntado.faltaElTexto}
            alEscribir={(escrito) => {
              alAbrir?.();
              alEscribir?.();
              apuntado.escribir(escrito);
            }}
          />
        </div>
      </div>
      <div
        inert={!estaAbierta}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
          estaAbierta ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="@container -mx-2 min-h-0 overflow-hidden px-2">
          <TextoQueCrece
            esCorta
            aria-label="Descripción"
            placeholder="Añadir una descripción"
            maxLength={MAXIMO_DE_LA_DESCRIPCION}
            className="text-base leading-6"
            value={apuntado.descripcion}
            onChange={({ target }) => apuntado.describir(target.value)}
          />
          <hr className="mb-4 border-borde-campo/20" />
          {dato ? (
            <SelectorDeDato
              dato={dato}
              nueva={apuntado.nueva}
              hoy={apuntado.hoy}
              alCorregir={apuntado.corregir}
              alVolver={volverALasEtiquetas}
            />
          ) : (
            <Etiquetas nueva={apuntado.nueva} hoy={apuntado.hoy} alElegir={setDato} />
          )}
        </div>
      </div>
    </form>
  );
}
