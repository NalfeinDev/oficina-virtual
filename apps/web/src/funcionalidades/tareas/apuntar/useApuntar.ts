import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';

import { useMomento } from '../../../compartido/fechas/useMomento';
import { completarCorreccion, type Correcciones } from '../datos/corregir';
import { entenderFrase } from '../entender/entender-frase';
import { aprender, proponerDepartamento } from '../proponer/proponer-departamento';
import type { Tarea } from '../tarea';
import { useAprendido } from '../aprendido.consultas';
import { buscarTarea, leerLaSerie } from '../datos/repetidas';
import { useCambiosDeTareas, useTareas, useUltimaMarca } from '../tareas.consultas';

interface Apuntada {
  id: string;
  marca: string;
}

interface DondeSeApunta {
  departamento?: Departamento;
  dia?: string;
  esSoloDeAqui?: boolean;
}

export function useApuntar({
  departamento = 'coordinacion',
  dia,
  esSoloDeAqui = false,
}: DondeSeApunta = {}) {
  const ahora = useMomento();
  const { apuntar, corregir: corregirTarea, quitar } = useCambiosDeTareas();
  const { aprendido, recordar } = useAprendido();
  const [frase, setFrase] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [correcciones, setCorrecciones] = useState<Correcciones>({});
  const [faltaElTexto, setFaltaElTexto] = useState(false);
  const [apuntada, setApuntada] = useState<Apuntada>();
  const ultimaMarca = useUltimaMarca();
  const tareas = useTareas();
  const sigueSiendoLoUltimo = apuntada?.marca === ultimaMarca;
  const ultima = sigueSiendoLoUltimo ? buscarTarea(tareas, apuntada?.id ?? '') : undefined;

  const entendida = entenderFrase(frase, ahora, dia);
  const porSusPalabras = proponerDepartamento(entendida.texto, aprendido);
  const propuesto =
    esSoloDeAqui || porSusPalabras === 'coordinacion' ? departamento : porSusPalabras;
  const nueva = { ...entendida, departamento: propuesto, ...correcciones };

  const corregir = (cambio: Correcciones) =>
    setCorrecciones({
      ...correcciones,
      ...completarCorreccion(nueva, cambio, dia ?? ahora.dia),
    });

  const guardar = () => {
    setFaltaElTexto(!nueva.texto);
    if (!nueva.texto) return;
    if (nueva.departamento !== propuesto) {
      recordar(aprender(nueva.texto, nueva.departamento, aprendido));
    }
    setApuntada(apuntar({ ...nueva, descripcion: descripcion.trim() }));
    setFrase('');
    setDescripcion('');
    setCorrecciones({});
  };

  return {
    ahora,
    hoy: ahora.dia,
    frase,
    descripcion,
    describir: setDescripcion,
    nueva,
    ultima,
    faltaElTexto,
    corregir,
    guardar,
    escribir: (texto: string) => {
      setFrase(texto);
      setFaltaElTexto(false);
    },
    cambiarLaHora: ({ id }: Tarea, hora: string) => {
      const { marca } = corregirTarea(id, { hora });
      setApuntada({ id: leerLaSerie(id), marca });
    },
    deshacer: ({ id }: Tarea) => {
      quitar(id);
      setApuntada(undefined);
    },
    olvidarLaUltima: () => setApuntada(undefined),
  };
}
