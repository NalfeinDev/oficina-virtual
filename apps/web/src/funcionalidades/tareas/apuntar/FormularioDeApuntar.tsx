import type { RefObject } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { CampoDeApuntar } from './CampoDeApuntar';
import { LoEntendido } from './LoEntendido';
import { UltimaApuntada } from './UltimaApuntada';
import type { useApuntar } from './useApuntar';

interface PropiedadesFormularioDeApuntar extends ReturnType<typeof useApuntar> {
  campo: RefObject<HTMLInputElement | null>;
}

export function FormularioDeApuntar({
  campo,
  ahora,
  hoy,
  frase,
  nueva,
  ultima,
  faltaElTexto,
  corregir,
  guardar,
  escribir,
  deshacer,
  cambiarLaHora,
}: PropiedadesFormularioDeApuntar) {
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(evento) => {
        evento.preventDefault();
        guardar();
        campo.current?.focus();
      }}
    >
      <CampoDeApuntar
        ref={campo}
        etiqueta="Qué hay que hacer y cuándo"
        placeholder="dentista el martes a las 5"
        value={frase}
        faltaElTexto={faltaElTexto}
        alEscribir={escribir}
      />
      <LoEntendido key={ultima?.id} nueva={nueva} hoy={hoy} alCorregir={corregir} />
      <UltimaApuntada
        ultima={ultima}
        ahora={ahora}
        alDeshacer={deshacer}
        alCambiarLaHora={cambiarLaHora}
      />
      <Button type="submit">Apuntar</Button>
    </form>
  );
}
