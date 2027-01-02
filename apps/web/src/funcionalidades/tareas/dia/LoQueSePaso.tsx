import { ChevronDown } from 'lucide-react';
import { use, useState } from 'react';

import { leerDiaDeLaSemana, sumarDias } from '../../../compartido/fechas/dias';
import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarAlEmpezar } from '../contar-tarea';
import { escribirCosas } from '../saludo/resumen';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas } from '../tareas.consultas';

const DIAS_DE_LA_SEMANA = 7;
const ES_FEMENINA = /^la /i;

export function LoQueSePaso({ tareas }: { tareas: Tarea[] }) {
  const { departamento, hoy } = use(ContextoDelPanel);
  const { dejarPara } = useCambiosDeTareas();
  const [eligeCuando, setEligeCuando] = useState(false);
  const mover = (dia: string | undefined) =>
    dejarPara(
      tareas.map(({ id }) => id),
      dia,
    );
  const masAdelante = [
    ['Mañana', sumarDias(hoy, 1)],
    ['La semana que viene', sumarDias(hoy, DIAS_DE_LA_SEMANA - leerDiaDeLaSemana(hoy))],
    ['Algún día', undefined],
  ] as const;
  const contadas = tareas.map((tarea) => ({
    id: tarea.id,
    nombre: nombrarAlEmpezar(tarea, departamento),
    cuando: redactarParaCuando(tarea.dia ?? hoy, hoy),
  }));
  const [primera] = contadas;
  const esUna = contadas.length === 1;

  return (
    <section
      aria-label="Lo que se quedó sin hacer"
      className="flex flex-col gap-4 rounded-base border border-borde-campo p-4"
    >
      <p className="text-base leading-6">
        {esUna && primera
          ? `${primera.nombre} se quedó ${primera.cuando}. ${preguntar(primera.nombre)}`
          : `Se quedaron ${escribirCosas(contadas.length)} de otros días. ¿Las movemos?`}
      </p>
      {!esUna && (
        <ul className="flex flex-col gap-2">
          {contadas.map(({ id, nombre, cuando }) => (
            <li key={id} className="text-base leading-6">
              {nombre} <span className="text-sm text-tinta-suave">{cuando}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="contorno" size="opcion" onClick={() => mover(hoy)}>
          A hoy
        </Button>
        <Button
          variant="contorno"
          size="opcion"
          className="group"
          aria-expanded={eligeCuando}
          onClick={() => setEligeCuando(!eligeCuando)}
        >
          Más adelante
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          />
        </Button>
        {eligeCuando && (
          <Desplegado>
            <div className="flex flex-wrap gap-2">
              {masAdelante.map(([nombre, dia]) => (
                <Button key={nombre} variant="contorno" size="opcion" onClick={() => mover(dia)}>
                  {nombre}
                </Button>
              ))}
            </div>
          </Desplegado>
        )}
      </div>
    </section>
  );
}

function preguntar(nombre: string): string {
  return ES_FEMENINA.test(nombre) ? '¿La movemos?' : '¿Lo movemos?';
}
