import { use } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { useEstaSinEstrenar } from '../tareas.consultas';
import { FRASES_DE_LOS_AGENTES, PARA_ESTRENAR } from '../vacio/frases';

interface PropiedadesSinNadaPorHacer {
  dia: string;
  quedaUna: boolean;
  hayHechas: boolean;
}

export function SinNadaPorHacer({ dia, quedaUna, hayHechas }: PropiedadesSinNadaPorHacer) {
  const { departamento, hoy } = use(ContextoDelPanel);
  const estaSinEstrenar = useEstaSinEstrenar();
  const frases = FRASES_DE_LOS_AGENTES[departamento];
  const elegirFrase = () => {
    if (estaSinEstrenar && departamento === 'coordinacion' && dia === hoy) return PARA_ESTRENAR;
    if (quedaUna) return dia === hoy ? 'Con esto, listo por hoy.' : 'Ese día, nada más.';
    if (dia === hoy) return `«${hayHechas ? frases.todoHecho : frases.hoy}»`;
    if (hayHechas) return 'Lo de ese día, todo hecho.';
    return dia > hoy ? `«${frases.diaLibre}»` : 'Ese día no dejaste nada apuntado.';
  };

  return <NadaEnLaLista>{elegirFrase()}</NadaEnLaLista>;
}

export function NadaEnLaLista({ children }: { children: string }) {
  return (
    <p className="my-auto py-4 text-center text-base leading-6 text-balance text-tinta-suave">
      {children}
    </p>
  );
}
