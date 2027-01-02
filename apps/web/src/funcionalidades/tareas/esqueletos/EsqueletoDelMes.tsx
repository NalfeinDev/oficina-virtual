import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { SobreLaOficina } from '../../../compartido/composicion/SobreLaOficina';
import { Hueco } from '../../../compartido/esqueletos/Hueco';
import { listarMes } from '../../../compartido/fechas/dias';
import { useMomento } from '../../../compartido/fechas/useMomento';
import { MarcoDelMes } from '../mes/MarcoDelMes';
import { EsqueletoDelDia } from './EsqueletoDelDia';

export function EsqueletoDelMes() {
  const { dia: hoy } = useMomento();

  return (
    <SobreLaOficina>
      <MarcoDelMes
        alLado={
          <div className="flex flex-col gap-6 overflow-hidden rounded-base bg-superficie p-4 lateral:max-h-full lateral:w-ancho-panel lateral:shrink-0 lateral:self-start lateral:justo:gap-4">
            <span className="flex h-6 items-center">
              <Hueco className="h-4 w-1/2" />
            </span>
            <EsqueletoDelDia />
          </div>
        }
      >
        <span className="flex h-12 items-center">
          <Hueco className="h-6 w-48" />
        </span>
        <span className="flex h-15 gap-1 overflow-hidden p-1">
          {DEPARTAMENTOS.map((id) => (
            <span key={id} className="grid size-13 shrink-0 place-items-center">
              <Hueco forma="circulo" className="size-10" />
            </span>
          ))}
        </span>
        <div className="flex flex-col lateral:min-h-0 lateral:grow">
          <span className="h-7" />
          <div className="grid auto-rows-[3.5rem] grid-cols-7 lateral:min-h-0 lateral:grow lateral:auto-rows-fr">
            {listarMes(hoy).map((dia) => (
              <span
                key={dia}
                className="p-1 lateral:-mr-px lateral:-mb-px lateral:border lateral:border-borde-campo/30"
              >
                <Hueco forma="circulo" className="mx-auto size-8 lateral:mx-0" />
              </span>
            ))}
          </div>
        </div>
      </MarcoDelMes>
    </SobreLaOficina>
  );
}
