import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirElDia } from '../datos/repartir';
import { useTareasDelPanel } from '../useTareasDelPanel';
import { resumirHoy, saludar } from './resumen';

export function Saludo({ departamento }: { departamento: Departamento }) {
  const { tareas, hoy, hora } = useTareasDelPanel(departamento);

  return (
    <>
      <span className="block text-lg leading-6 font-extrabold">{saludar(hora, departamento)}</span>{' '}
      <span className="block text-base leading-6 lateral:text-sm lateral:leading-6">
        {resumirHoy(pedirElDia(tareas, hoy, { dia: hoy, hora }))}
      </span>
    </>
  );
}
