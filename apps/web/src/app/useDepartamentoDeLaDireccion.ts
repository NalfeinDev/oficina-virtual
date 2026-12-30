import {
  type Departamento,
  esquemaDepartamento,
} from '@oficina/contratos/departamentos/departamento';
import { useLocation, useNavigate, useParams } from 'react-router';

export function useDepartamentoDeLaDireccion() {
  const { departamento } = useParams();
  const { key: claveDelViaje } = useLocation();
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
