import { useNavigate } from 'react-router';

import { describirFallo } from '../../compartido/api/contar-fallos';
import { tieneCodigo } from '../../compartido/api/error-de-api';
import { Esperando } from '../../compartido/composicion/Esperando';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { EnlaceQueNoVale } from './EnlaceQueNoVale';
import { PasoRestablecer } from './PasoRestablecer';
import { useEnlaceDeRestablecer } from './useEnlaceDeRestablecer';

export function PaginaRestablecer() {
  const navegar = useNavigate();
  const irAEntrar = () => void navegar('/entrar', { replace: true });
  const { secreto, vale, error, estaComprobando, haTerminado, reintentar, apuntarQueHaTerminado } =
    useEnlaceDeRestablecer();

  if (haTerminado) return <PaginaDeError fallo="contrasenaCambiada" alPulsar={irAEntrar} />;
  if (estaComprobando) return <Esperando>Mirando tu enlace…</Esperando>;
  if (tieneCodigo(error, 'ENLACE_NO_VALIDO')) return <EnlaceQueNoVale />;
  if (error && !tieneCodigo(error, 'DATOS_NO_VALIDOS')) {
    return <PaginaDeError {...describirFallo(error)} alPulsar={reintentar} />;
  }
  if (vale) return <PasoRestablecer secreto={secreto} alTerminar={apuntarQueHaTerminado} />;
  return <PaginaDeError fallo="enlaceIncompleto" alPulsar={irAEntrar} />;
}
