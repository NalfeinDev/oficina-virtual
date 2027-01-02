import { MEDIO_DIA, sumarMinutos } from '../../../compartido/fechas/horas';
import { Opcion, Opciones } from '../apuntar/Opciones';

interface PropiedadesMananaOTarde {
  hora: string;
  alElegir: (hora: string) => void;
}

export function MananaOTarde({ hora, alElegir }: PropiedadesMananaOTarde) {
  return (
    <div className="flex flex-col gap-2">
      <p role="alert" className="text-base leading-6">
        ¿De la mañana o de la tarde?
      </p>
      <Opciones etiqueta="¿De la mañana o de la tarde?">
        <Opcion estaElegida={false} alPulsar={() => alElegir(hora)}>
          De la mañana
        </Opcion>
        <Opcion estaElegida={false} alPulsar={() => alElegir(sumarMinutos(hora, MEDIO_DIA))}>
          De la tarde
        </Opcion>
      </Opciones>
    </div>
  );
}
