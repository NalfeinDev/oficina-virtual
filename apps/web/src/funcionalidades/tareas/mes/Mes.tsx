import { cn } from 'cn';
import { useRef } from 'react';

import { listarSemana, separarDia, sumarMeses } from '../../../compartido/fechas/dias';
import { redactarDiaDeLaSemana, redactarMes } from '../../../compartido/fechas/redactar-dia';
import { pedirLasDelDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { CasillaDelMes } from './CasillaDelMes';
import { useBordesDelMes } from './useBordesDelMes';
import { useDeslizar } from './useDeslizar';
import { useLineasPorCasilla } from './useLineasPorCasilla';
import { useTeclasDelMes } from './useTeclasDelMes';

interface PropiedadesMes {
  dias: string[];
  tareas: Tarea[];
  hoy: string;
  elegido: string | undefined;
  enFoco?: string;
  esPequenio?: boolean;
  desde?: string;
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
  desde = hoy,
  alElegir,
  alEnfocar = alElegir,
}: PropiedadesMes) {
  const teclas = useTeclasDelMes(enFoco, alEnfocar);
  const deslizar = useDeslizar((sentido) => alEnfocar(sumarMeses(enFoco, sentido)));
  useBordesDelMes(teclas.ref, (sentido) => alEnfocar(sumarMeses(enFoco, sentido)));
  const { mes } = separarDia(enFoco);
  const cuerpo = useRef<HTMLTableSectionElement>(null);
  const semana = cn(!esPequenio && 'lateral:grid lateral:min-h-0 lateral:grid-cols-7');
  const lunes = dias.filter((_, posicion) => posicion % 7 === 0);
  const lineas = useLineasPorCasilla(cuerpo, lunes.length);

  return (
    <table
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role -- es el patrón de rejilla de WAI-ARIA
      role="grid"
      aria-label={redactarMes(enFoco)}
      className={cn(
        'w-full min-w-0 table-fixed touch-pan-y',
        !esPequenio && 'lateral:flex lateral:min-h-0 lateral:grow lateral:flex-col',
      )}
      {...teclas}
      {...deslizar}
    >
      <thead className={cn(!esPequenio && 'lateral:block')}>
        <tr className={semana}>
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
      <tbody
        ref={cuerpo}
        className={cn(
          !esPequenio && 'lateral:grid lateral:min-h-0 lateral:grow lateral:auto-rows-fr',
        )}
      >
        {lunes.map((primero) => (
          <tr
            key={primero}
            // oxlint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role, jsx-a11y/no-redundant-roles -- con otra forma de colocarse, Safari deja de verla como fila
            role="row"
            className={semana}
          >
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
                lineas={lineas}
                sePuedeElegir={!esPequenio || dia >= desde}
                alElegir={() => alElegir(dia)}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
