import type { AltaAbierta } from '@oficina/contratos/acceso/alta';
import { useNavigate } from 'react-router';

import { elegirFalloDePantalla } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { useElegirContrasena, useTerminarAlta } from '../acceso.consultas';
import { InvitacionQueNoVale } from './InvitacionQueNoVale';
import { PasoAnadirElCodigo } from './PasoAnadirElCodigo';
import { PasoElegirContrasena } from './PasoElegirContrasena';
import { PasoGuardarLosCodigos } from './PasoGuardarLosCodigos';
import { useFormularioDeContrasenaNueva } from '../../compartido/formularios/useFormularioDeContrasenaNueva';
import { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';

interface PropiedadesPasosDelAlta {
  cuenta: AltaAbierta | undefined;
  yaHabiaTerminado: boolean;
  alTerminar: () => void;
}

export function PasosDelAlta({ cuenta, yaHabiaTerminado, alTerminar }: PropiedadesPasosDelAlta) {
  const navegar = useNavigate();
  const irALaOficina = () => void navegar('/', { replace: true });
  const elegir = useElegirContrasena();
  const terminar = useTerminarAlta();
  const contrasena = useFormularioDeContrasenaNueva(elegir);
  const codigo = useFormularioDelPrimerCodigo(terminar, alTerminar);

  if (terminar.data) {
    return <PasoGuardarLosCodigos codigos={terminar.data.codigos} alAcabar={irALaOficina} />;
  }
  if (yaHabiaTerminado) return <PaginaDeError fallo="altaTerminada" alPulsar={irALaOficina} />;

  const conFallo = elegir.error ? elegir : terminar;
  const fallo = elegirFalloDePantalla(conFallo.error);
  if (fallo?.fallo === 'enlaceQueNoVale') return <InvitacionQueNoVale error={conFallo.error} />;
  if (fallo) return <PaginaDeError {...fallo} alPulsar={conFallo.reset} />;
  if (elegir.data) {
    return (
      <PasoAnadirElCodigo secretoNuevo={elegir.data} formulario={codigo} alVolver={elegir.reset} />
    );
  }
  return <PasoElegirContrasena cuenta={cuenta} formulario={contrasena} />;
}
