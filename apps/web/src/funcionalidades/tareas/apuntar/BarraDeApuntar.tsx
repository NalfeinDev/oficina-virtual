import { cn } from 'cn';
import { useEffect, useEffectEvent, useRef } from 'react';

import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { useAltoDelTeclado } from '../../../compartido/movimiento/useAltoDelTeclado';
import { AvisoDeChoque } from '../choques/AvisoDeChoque';
import { AvisoDeMover } from '../mover/AvisoDeMover';
import { BARRA_EN_REPOSO, PREGUNTA, SITIO_DE_LA_BARRA } from './barra';
import { CajaDeApuntar } from './CajaDeApuntar';
import { contarLoApuntado } from './contar-lo-apuntado';
import { useApuntar } from './useApuntar';
import { useChoqueDeLaUltima } from './useChoqueDeLaUltima';

const EJEMPLO = 'Por ejemplo: dentista a las 5';
const LO_QUE_FLOTA = '[data-slot="globo"]';

interface PropiedadesBarraDeApuntar {
  estaAbierta: boolean;
  estaOculta: boolean;
  alAbrirOCerrar: (estaAbierta: boolean) => void;
}

export function BarraDeApuntar({
  estaAbierta,
  estaOculta,
  alAbrirOCerrar,
}: PropiedadesBarraDeApuntar) {
  const barra = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const altoDelTeclado = useAltoDelTeclado();
  const apuntado = useApuntar();
  const { ultima, ahora } = apuntado;
  const { choque, dejarlaIgual } = useChoqueDeLaUltima(ultima, ahora);
  const cerrar = useEffectEvent(() => alAbrirOCerrar(false));

  useEffect(() => {
    if (!estaAbierta) return undefined;
    campo.current?.focus({ preventScroll: true });
    const mirarSiEsFuera = ({ target }: PointerEvent) => {
      if (!(target instanceof Element) || barra.current?.contains(target)) return;
      if (target.closest(LO_QUE_FLOTA)) return;
      campo.current?.blur();
      cerrar();
    };
    document.addEventListener('pointerdown', mirarSiEsFuera, { capture: true });
    return () => document.removeEventListener('pointerdown', mirarSiEsFuera, { capture: true });
  }, [estaAbierta]);

  return (
    <div
      className={cn(SITIO_DE_LA_BARRA, estaOculta && 'hidden')}
      style={altoDelTeclado > 0 ? { bottom: altoDelTeclado + 8 } : undefined}
    >
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Esc encoge la barra desde cualquiera de sus campos */}
      <div
        ref={barra}
        data-slot="barra"
        data-abierta={estaAbierta || undefined}
        className={cn(
          'sobre-cristal pointer-events-auto relative flex justify-center text-base text-tinta transition-[width] duration-200 ease-out dark:scheme-dark motion-reduce:transition-none',
          estaAbierta ? 'w-full md:w-120 md:starting:w-90' : 'w-full md:w-90',
        )}
        onKeyDown={(evento) => {
          if (evento.key !== 'Escape') return;
          evento.stopPropagation();
          campo.current?.focus();
          alAbrirOCerrar(false);
        }}
      >
        <div className="pointer-events-none absolute inset-x-0 bottom-full flex justify-center pb-2 *:pointer-events-auto">
          {ultima && choque ? (
            <AvisoDeChoque
              choque={choque}
              tarea={ultima}
              hoy={ahora.dia}
              alDejarla={dejarlaIgual}
              alCambiarLaHora={(hora) => apuntado.cambiarLaHora(ultima, hora)}
            />
          ) : (
            <AvisoDeMover
              sitio="relative"
              aviso={ultima && contarLoApuntado(ultima, ahora.dia)}
              alDeshacer={() => ultima && apuntado.deshacer(ultima)}
              alAcabar={apuntado.olvidarLaUltima}
            />
          )}
        </div>
        <CajaDeApuntar
          campo={campo}
          apuntado={apuntado}
          etiqueta="Qué hay que hacer y cuándo"
          ejemplo={estaAbierta ? EJEMPLO : PREGUNTA}
          estaAbierta={estaAbierta}
          cara={
            <button
              type="button"
              aria-hidden
              tabIndex={-1}
              className={cn('cursor-text', estaAbierta && '-my-2')}
              onClick={() => {
                alAbrirOCerrar(true);
                campo.current?.focus();
              }}
            >
              <Retrato de={ultima?.departamento ?? 'coordinacion'} tamanio="pequenio" />
            </button>
          }
          className={cn(
            'barra-fina max-h-[calc(100dvh-2rem)] w-full shadow-superficie transition-[padding,border-radius,border-color] duration-200',
            estaAbierta
              ? 'overflow-y-auto rounded-medio'
              : cn(BARRA_EN_REPOSO, 'h-14 overflow-hidden md:w-full'),
          )}
          alAbrir={() => alAbrirOCerrar(true)}
        />
      </div>
    </div>
  );
}
