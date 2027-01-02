import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { Hueco } from '../../../compartido/esqueletos/Hueco';
import { tieneSemana } from '../con-semana';
import { EsqueletoDelDia } from './EsqueletoDelDia';

const DIAS = [0, 1, 2, 3, 4, 5, 6];

export function EsqueletoDelPanel({ departamento }: { departamento: Departamento }) {
  return (
    <div className="flex flex-col gap-6 p-4 max-lateral:md:p-6 lateral:gap-4">
      {tieneSemana(departamento) && (
        <div className="flex flex-col gap-2">
          <span className="flex h-11 lateral:h-8 items-center justify-between">
            <Hueco className="h-4 w-28" />
            <Hueco className="h-4 w-24" />
          </span>
          <div className="grid h-19 grid-cols-7 md:h-20">
            {DIAS.map((dia) => (
              <span key={dia} className="flex flex-col items-center justify-center gap-2">
                <Hueco className="size-4" />
                <Hueco forma="circulo" className="size-6" />
              </span>
            ))}
          </div>
        </div>
      )}
      <EsqueletoDelDia />
    </div>
  );
}
