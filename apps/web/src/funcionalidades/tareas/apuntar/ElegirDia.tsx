import { pedirElLunesQueViene, sumarDias } from '../../../compartido/fechas/dias';
import type { Correcciones } from '../datos/corregir';
import { MesPequenio } from '../mes/MesPequenio';
import { Opcion, Opciones } from './Opciones';

interface PropiedadesElegirDia {
  dia: string | undefined;
  hoy: string;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirDia({ dia, hoy, alElegir }: PropiedadesElegirDia) {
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
            alPulsar={() => alElegir({ dia: opcion })}
          >
            {nombre}
          </Opcion>
        ))}
      </Opciones>
      <MesPequenio elegido={dia} hoy={hoy} alElegir={(nuevo) => alElegir({ dia: nuevo })} />
      <Opciones etiqueta="Sin día">
        <Opcion estaElegida={!dia} alPulsar={() => alElegir({ dia: undefined })}>
          Algún día
        </Opcion>
      </Opciones>
    </div>
  );
}
