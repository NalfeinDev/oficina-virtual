import { Campo } from '../../../compartido/formularios/Campo';
import { Opcion, Opciones } from './Opciones';
import type { Correcciones } from './useApuntar';

const MEDIO_DIA_EN_HORAS = 12;
const HORAS_DEL_DIA = 24;

interface PropiedadesElegirHora {
  hora: string | undefined;
  alElegir: (cambio: Correcciones) => void;
  alEscribir: (cambio: Correcciones) => void;
}

export function ElegirHora({ hora, alElegir, alEscribir }: PropiedadesElegirHora) {
  const laOtra = hora && cambiarDeMitad(hora);

  return (
    <>
      <Opciones etiqueta="Hora">
        {laOtra && (
          <Opcion estaElegida={false} alPulsar={() => alElegir({ hora: laOtra })}>
            Mejor a las {laOtra}
          </Opcion>
        )}
        <Opcion estaElegida={!hora} alPulsar={() => alElegir({ hora: undefined })}>
          Sin hora
        </Opcion>
      </Opciones>
      <Campo
        type="time"
        etiqueta="Otra hora"
        value={hora ?? ''}
        onChange={({ target }) => alEscribir({ hora: target.value || undefined })}
      />
    </>
  );
}

function cambiarDeMitad(hora: string): string {
  const otra = (Number(hora.slice(0, 2)) + MEDIO_DIA_EN_HORAS) % HORAS_DEL_DIA;
  return `${String(otra).padStart(2, '0')}${hora.slice(2)}`;
}
