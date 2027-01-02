import type { RefObject } from 'react';

import { Campo } from '../../../compartido/formularios/Campo';
import { Button } from '../../../compartido/interfaz/button';
import { LoEntendido } from './LoEntendido';
import { UltimaApuntada } from './UltimaApuntada';
import type { useApuntar } from './useApuntar';

const LARGO_MAXIMO = 200;

interface PropiedadesFormularioDeApuntar extends ReturnType<typeof useApuntar> {
  campo: RefObject<HTMLInputElement | null>;
}

export function FormularioDeApuntar({
  campo,
  hoy,
  frase,
  nueva,
  ultima,
  faltaElTexto,
  corregir,
  guardar,
  escribir,
  deshacer,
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
      <Campo
        ref={campo}
        etiqueta="Qué hay que hacer y cuándo"
        etiquetaOculta
        placeholder="dentista el martes a las 5"
        className="placeholder:text-tinta-suave"
        value={frase}
        maxLength={LARGO_MAXIMO}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        error={faltaElTexto ? 'Falta decir qué hay que hacer.' : undefined}
        onChange={({ target }) => escribir(target.value)}
      />
      <LoEntendido key={ultima?.id} nueva={nueva} hoy={hoy} alCorregir={corregir} />
      <UltimaApuntada ultima={ultima} hoy={hoy} alDeshacer={deshacer} />
      <Button type="submit">Apuntar</Button>
    </form>
  );
}
