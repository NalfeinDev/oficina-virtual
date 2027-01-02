import { pedirElLunesQueViene, sumarDias } from '../../../compartido/fechas/dias';
import type { Correcciones } from '../datos/corregir';
import { ElegirHoras } from '../horas/ElegirHoras';
import { MesPequenio } from '../mes/MesPequenio';
import type { Cuando } from '../tarea';
import { Opcion, Opciones } from './Opciones';

interface PropiedadesElegirDia {
  actual: Cuando;
  hoy: string;
  alElegirDia: (dia: string | undefined) => void;
  alElegirHoras: (cambio: Correcciones) => void;
}

export function ElegirDia({ actual, hoy, alElegirDia, alElegirHoras }: PropiedadesElegirDia) {
  const { dia, hora, duracion } = actual;
  const accesos = [
    ['Hoy', hoy],
    ['Mañana', sumarDias(hoy, 1)],
    ['La semana que viene', pedirElLunesQueViene(hoy)],
  ] as const;

  return (
    <div className="flex flex-col gap-2">
      <Opciones etiqueta="Día">
        {accesos.map(([nombre, opcion]) => (
          <Opcion
            key={nombre}
            estaElegida={dia === opcion}
            className="grow px-2"
            alPulsar={() => alElegirDia(opcion)}
          >
            {nombre}
          </Opcion>
        ))}
      </Opciones>
      <MesPequenio elegido={dia} hoy={hoy} alElegir={alElegirDia} />
      <Opciones etiqueta="Sin día">
        <Opcion estaElegida={!dia} alPulsar={() => alElegirDia(undefined)}>
          Algún día
        </Opcion>
      </Opciones>
      <hr className="my-2 border-borde-campo/30" />
      <ElegirHoras hora={hora} duracion={duracion} alElegir={alElegirHoras} />
    </div>
  );
}
