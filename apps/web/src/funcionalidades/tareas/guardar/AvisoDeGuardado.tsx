import { useQuery, useQueryClient } from '@tanstack/react-query';
import { cn } from 'cn';

import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';
import { FLOTA } from '../../../compartido/interfaz/flota';
import { redactarAviso } from './redactar-aviso';
import { cambiarSinConfirmar, SIN_CONFIRMAR } from './sin-confirmar';
import { useGuardar } from './useGuardar';

export function AvisoDeGuardado() {
  const cliente = useQueryClient();
  const guardar = useGuardar();
  const { data: sinConfirmar } = useQuery(SIN_CONFIRMAR);
  const aviso = redactarAviso(sinConfirmar);
  const olvidar = () =>
    cambiarSinConfirmar(cliente, () => ({ fallidos: [], seHaPisadoOtroCambio: false }));
  const repetir = () => {
    olvidar();
    for (const { cambios } of sinConfirmar.fallidos) guardar(cambios);
  };

  return (
    <div
      role="alert"
      className="pointer-events-none fixed inset-x-margen top-margen z-60 flex justify-center"
    >
      {aviso && (
        <div className={cn(FLOTA, 'pointer-events-auto flex max-w-md items-start gap-2 p-4')}>
          <Retrato de={aviso.de} tamanio="pequenio" />
          <div className="flex min-w-0 flex-col gap-2">
            <p className="leading-6">{aviso.frase}</p>
            {aviso.loEscrito && (
              <p className="line-clamp-2 leading-6 font-bold wrap-anywhere">{aviso.loEscrito}</p>
            )}
            <div className="-ml-2 flex items-center">
              {aviso.sePuedeRepetir && (
                <Button variant="compacto" size="opcion" onClick={repetir}>
                  Probar otra vez
                </Button>
              )}
              <Button variant="ligero" size="enLista" className="px-2" onClick={olvidar}>
                {aviso.sePuedeRepetir ? 'Dejarlo' : 'Vale'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
