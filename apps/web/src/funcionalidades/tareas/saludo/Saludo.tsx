import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirElDia } from '../datos/repartir';
import { desplegarRepetidas } from '../datos/repetidas';
import { useEstaSinEstrenar } from '../tareas.consultas';
import { useTareasDelPanel } from '../useTareasDelPanel';
import { BIENVENIDA, resumirHoy, saludar } from './resumen';

export function Saludo({ departamento }: { departamento: Departamento }) {
  const { tareas, hoy, hora } = useTareasDelPanel(departamento);

  const estaSinEstrenar = useEstaSinEstrenar();
  const esSuBienvenida = estaSinEstrenar && departamento === 'coordinacion';
  const deHoy = desplegarRepetidas(tareas, hoy, hoy);

  return (
    <>
      <span className="block text-lg leading-6 font-extrabold">
        {esSuBienvenida ? BIENVENIDA.saludo : saludar(hora, departamento)}
      </span>{' '}
      <span className="block text-base leading-6 lateral:text-sm lateral:leading-6">
        {esSuBienvenida ? BIENVENIDA.frase : resumirHoy(pedirElDia(deHoy, hoy, { dia: hoy, hora }))}
      </span>
    </>
  );
}
