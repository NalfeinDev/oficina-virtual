import { cn } from 'cn';

import { listarSemana, separarDia, sumarMeses } from '../../../compartido/fechas/dias';
import { redactarDiaDeLaSemana, redactarMes } from '../../../compartido/fechas/redactar-dia';
import { pedirLasDelDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { CasillaDelMes } from './CasillaDelMes';
import { useBordesDelMes } from './useBordesDelMes';
import { useDeslizar } from './useDeslizar';
import { useTeclasDelMes } from './useTeclasDelMes';

interface PropiedadesMes {
  dias: string[];
  tareas: Tarea[];
  hoy: string;
  elegido: string | undefined;
  enFoco?: string;
  esPequenio?: boolean;
  alElegir: (dia: string) => void;
  alEnfocar?: (dia: string) => void;
}

export function Mes({
  dias,
  tareas,
  hoy,
  elegido,
  enFoco = elegido ?? hoy,
  esPequenio = false,
  alElegir,
  alEnfocar = alElegir,
}: PropiedadesMes) {
  const teclas = useTeclasDelMes(enFoco, alEnfocar);
  const deslizar = useDeslizar((sentido) => alEnfocar(sumarMeses(enFoco, sentido)));
  useBordesDelMes(teclas.ref, (sentido) => alEnfocar(sumarMeses(enFoco, sentido)));
  const { mes } = separarDia(enFoco);
  const lunes = dias.filter((_, posicion) => posicion % 7 === 0);

  return (
    <table
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- es el patrón de rejilla de WAI-ARIA
      role="grid"
      aria-label={redactarMes(enFoco)}
      className={cn('w-full min-w-0 table-fixed touch-pan-y', !esPequenio && 'lateral:grow')}
      {...teclas}
      {...deslizar}
    >
      <thead>
        <tr>
          {listarSemana(hoy).map((dia) => {
            const nombre = redactarDiaDeLaSemana(dia);
            return (
              <th
                key={dia}
                scope="col"
                abbr={nombre}
                className="pb-2 text-sm font-medium text-tinta-suave"
              >
                <span aria-hidden className={cn(!esPequenio && 'lateral:hidden')}>
                  {nombre === 'Miércoles' ? 'X' : nombre.charAt(0)}
                </span>
                <span className={esPequenio ? 'sr-only' : 'max-lateral:sr-only'}>{nombre}</span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {lunes.map((primero) => (
          <tr key={primero}>
            {listarSemana(primero).map((dia) => (
              <CasillaDelMes
                key={dia}
                dia={dia}
                tareas={pedirLasDelDia(tareas, dia)}
                esHoy={dia === hoy}
                esDeOtroMes={separarDia(dia).mes !== mes}
                estaElegido={dia === elegido}
                estaEnFoco={dia === enFoco}
                esPequenio={esPequenio}
                sePuedeElegir={!esPequenio || dia >= hoy}
                alElegir={() => alElegir(dia)}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
