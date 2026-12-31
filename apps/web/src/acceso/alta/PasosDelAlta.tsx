import type { AltaAbierta } from '@oficina/contratos/acceso/alta';
import { useNavigate } from 'react-router';

import { elegirFalloDePantalla } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { useElegirContrasena, useTerminarAlta } from '../acceso.consultas';
import { PasoAnadirElCodigo } from './PasoAnadirElCodigo';
import { PasoElegirContrasena } from './PasoElegirContrasena';
import { PasoGuardarLosCodigos } from './PasoGuardarLosCodigos';
import { useFormularioDeContrasenaNueva } from './useFormularioDeContrasenaNueva';
import { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';

interface PropiedadesPasosDelAlta {
  cuenta: AltaAbierta | undefined;
  yaHabiaTerminado: boolean;
  alTerminar: () => void;
}

export function PasosDelAlta({ cuenta, yaHabiaTerminado, alTerminar }: PropiedadesPasosDelAlta) {
  const navegar = useNavigate();
  const irA = (destino: '/' | '/entrar') => () => void navegar(destino, { replace: true });
  const elegir = useElegirContrasena();
  const terminar = useTerminarAlta();
  const contrasena = useFormularioDeContrasenaNueva(elegir);
  const codigo = useFormularioDelPrimerCodigo(terminar, alTerminar);

  if (terminar.data) {
    return <PasoGuardarLosCodigos codigos={terminar.data.codigos} alAcabar={irA('/')} />;
  }
  if (yaHabiaTerminado) return <PaginaDeError fallo="altaTerminada" alPulsar={irA('/')} />;

  const conFallo = elegir.error ? elegir : terminar;
  const fallo = elegirFalloDePantalla(conFallo.error);
  if (fallo) {
    const alPulsar = fallo.fallo === 'enlaceQueNoVale' ? irA('/entrar') : conFallo.reset;
    return <PaginaDeError {...fallo} alPulsar={alPulsar} />;
  }
  if (elegir.data) {
    return (
      <PasoAnadirElCodigo secretoNuevo={elegir.data} formulario={codigo} alVolver={elegir.reset} />
    );
  }
  return <PasoElegirContrasena cuenta={cuenta} formulario={contrasena} />;
}
