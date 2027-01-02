import { cn } from 'cn';
import { use } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { CuadroDeMarcar } from '../../../compartido/formularios/CuadroDeMarcar';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { contarTarea } from '../contar-tarea';
import type { Tarea } from '../tarea';
import { DejarParaOtroDia } from './DejarParaOtroDia';

export function FilaDeTarea({ tarea }: { tarea: Tarea }) {
  const { departamento, hoy, celebrando, alMarcar, alAcabarElGesto } = use(ContextoDelPanel);
  const { texto, detalle, seHaPasado } = contarTarea(tarea, departamento, hoy);
  const { avatar } = FICHAS_DE_DEPARTAMENTOS[tarea.departamento];
  const estaHecha = tarea.hechaEl !== undefined;

  return (
    <li>
      <label className="flex min-h-control cursor-pointer items-center gap-2 rounded-pequenio px-4 py-2 hover:bg-principal-suave">
        <CuadroDeMarcar
          aria-label={[texto, detalle, `con ${avatar}`].filter(Boolean).join(', ')}
          checked={estaHecha}
          onChange={() => alMarcar(tarea)}
        />
        <span className="min-w-0 grow">
          <span
            className={cn(
              'block text-base leading-6 wrap-anywhere',
              estaHecha && 'text-tinta-suave',
            )}
          >
            {texto}
          </span>
          {detalle && (
            <span className="block text-detalle text-tinta-suave md:text-sm">{detalle}</span>
          )}
        </span>
        {estaHecha && (
          <span aria-hidden className="shrink-0 text-base font-medium text-principal">
            Deshacer
          </span>
        )}
        <span
          data-celebra={celebrando === tarea.id || undefined}
          className="shrink-0 data-celebra:animate-celebrar motion-reduce:data-celebra:animate-none"
          onAnimationEnd={alAcabarElGesto}
        >
          <Retrato de={tarea.departamento} tamanio="pequenio" />
        </span>
      </label>
      {seHaPasado && <DejarParaOtroDia tarea={tarea} />}
    </li>
  );
}
