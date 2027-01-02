import {
  type Departamento,
  esquemaDepartamento,
} from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { PARAMETRO_DE_LA_FICHA } from '../funcionalidades/tareas/useFicha';

export function useDepartamentoDeLaDireccion() {
  const { departamento } = useParams();
  const { key, search } = useLocation();
  const [claveDelViaje, setClaveDelViaje] = useState(key);
  const hayFicha = new URLSearchParams(search).has(PARAMETRO_DE_LA_FICHA);
  if (!hayFicha && key !== claveDelViaje) setClaveDelViaje(key);
  const navegar = useNavigate();
  const elegido = esquemaDepartamento.safeParse(departamento).data;

  function elegir(nuevo: Departamento | undefined) {
    void navegar(`/${nuevo ?? ''}`, { replace: nuevo === elegido });
  }

  return {
    elegido,
    claveDelViaje,
    elegir,
    existe: departamento === undefined || elegido !== undefined,
  };
}
