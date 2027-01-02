import { use } from 'react';

import { TextoConEnlaces } from '../../../compartido/enlaces/TextoConEnlaces';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import { MAXIMO_DE_LA_DESCRIPCION } from '@oficina/contratos/tareas/tarea';
import type { Tarea } from '../tarea';
import { CampoQueSeGuarda } from './CampoQueSeGuarda';

interface PropiedadesDescripcion {
  tarea: Tarea;
  seEdita: boolean;
  alEditar: (seEdita: boolean) => void;
}

export function Descripcion({ tarea, seEdita, alEditar }: PropiedadesDescripcion) {
  const { alCorregir } = use(ContextoDeMover);
  if (seEdita) {
    return (
      <CampoQueSeGuarda
        sePuedeVaciar
        ref={enfocarAlFinal}
        aria-label="Descripción"
        maxLength={MAXIMO_DE_LA_DESCRIPCION}
        className="text-base leading-6"
        valor={tarea.descripcion}
        alGuardar={(descripcion) => alCorregir(tarea, { descripcion })}
        alSalir={() => alEditar(false)}
      />
    );
  }

  return (
    tarea.descripcion && (
      <div className="relative -mx-2 rounded-pequenio p-2 transition-colors hover:bg-campo-encima motion-reduce:transition-none">
        <p className="leading-6 wrap-anywhere whitespace-pre-wrap">
          <TextoConEnlaces texto={tarea.descripcion} />
        </p>
        <button
          type="button"
          aria-label="Cambiar la descripción"
          className="absolute inset-0 cursor-text rounded-pequenio outline-principal focus-visible:outline-3"
          onClick={() => alEditar(true)}
        />
      </div>
    )
  );
}

function enfocarAlFinal(campo: HTMLTextAreaElement | null) {
  campo?.focus();
  campo?.setSelectionRange(campo.value.length, campo.value.length);
}
