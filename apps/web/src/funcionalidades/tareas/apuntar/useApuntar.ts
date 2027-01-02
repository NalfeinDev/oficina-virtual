import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';

import { useMomento } from '../../../compartido/fechas/useMomento';
import { entenderFrase } from '../entender/entender-frase';
import { aprender, proponerDepartamento } from '../proponer/proponer-departamento';
import type { Cuando, Tarea } from '../tarea';
import { useAprendido, useCambiosDeTareas } from '../tareas.consultas';

const SIN_DIA = { dia: undefined, hora: undefined, repeticion: undefined };

export type Correcciones = Partial<Cuando & { departamento: Departamento }>;

interface DondeSeApunta {
  departamento?: Departamento;
  dia?: string;
}

export function useApuntar({ departamento = 'coordinacion', dia }: DondeSeApunta = {}) {
  const ahora = useMomento();
  const { apuntar, quitar } = useCambiosDeTareas();
  const { aprendido, recordar } = useAprendido();
  const [frase, setFrase] = useState('');
  const [correcciones, setCorrecciones] = useState<Correcciones>({});
  const [faltaElTexto, setFaltaElTexto] = useState(false);
  const [ultima, setUltima] = useState<Tarea>();

  const entendida = entenderFrase(frase, ahora, dia);
  const porSusPalabras = proponerDepartamento(entendida.texto, aprendido);
  const propuesto = porSusPalabras === 'coordinacion' ? departamento : porSusPalabras;
  const nueva = { ...entendida, departamento: propuesto, ...correcciones };

  const corregir = (cambio: Correcciones) => {
    const diaQueQueda = 'dia' in cambio ? cambio.dia : nueva.dia;
    const necesitaDia = Boolean(cambio.hora ?? cambio.repeticion);
    const quitaElDia = 'dia' in cambio && !cambio.dia;
    setCorrecciones({
      ...correcciones,
      ...cambio,
      ...(quitaElDia && SIN_DIA),
      ...(necesitaDia && !diaQueQueda && { dia: dia ?? ahora.dia }),
    });
  };

  const guardar = () => {
    setFaltaElTexto(!nueva.texto);
    if (!nueva.texto) return;
    if (nueva.departamento !== propuesto) {
      recordar(aprender(nueva.texto, nueva.departamento, aprendido));
    }
    setUltima(apuntar(nueva));
    setFrase('');
    setCorrecciones({});
  };

  return {
    hoy: ahora.dia,
    frase,
    nueva,
    ultima,
    faltaElTexto,
    corregir,
    guardar,
    escribir: (texto: string) => {
      setFrase(texto);
      setFaltaElTexto(false);
    },
    deshacer: ({ id }: Tarea) => {
      quitar(id);
      setUltima(undefined);
    },
    olvidarLaUltima: () => setUltima(undefined),
  };
}
