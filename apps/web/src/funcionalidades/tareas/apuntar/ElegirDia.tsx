import { sumarDias } from '../../../compartido/fechas/dias';
import { Campo } from '../../../compartido/formularios/Campo';
import { Opcion, Opciones } from './Opciones';
import type { Correcciones } from '../datos/corregir';

interface PropiedadesElegirDia {
  dia: string | undefined;
  hoy: string;
  alElegir: (cambio: Correcciones) => void;
  alEscribir: (cambio: Correcciones) => void;
}

export function ElegirDia({ dia, hoy, alElegir, alEscribir }: PropiedadesElegirDia) {
  const opciones = [
    ['Hoy', hoy],
    ['Mañana', sumarDias(hoy, 1)],
    ['Algún día', undefined],
  ] as const;

  return (
    <>
      <Opciones etiqueta="Día">
        {opciones.map(([nombre, opcion]) => (
          <Opcion
            key={nombre}
            estaElegida={dia === opcion}
            alPulsar={() => alElegir({ dia: opcion })}
          >
            {nombre}
          </Opcion>
        ))}
      </Opciones>
      <Campo
        type="date"
        etiqueta="Otro día"
        min={hoy}
        value={dia ?? ''}
        onChange={({ target }) => alEscribir({ dia: target.value || undefined })}
      />
    </>
  );
}
