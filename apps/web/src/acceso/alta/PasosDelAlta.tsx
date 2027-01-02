import { TextoSegunAncho } from '../../compartido/composicion/TextoSegunAncho';
import type { AltaAbierta } from '@oficina/contratos/acceso/alta';
import { useNavigate } from 'react-router';

import { elegirFalloDePantalla } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { useElegirContrasena, useTerminarAlta } from '../acceso.consultas';
import { InvitacionQueNoVale } from './InvitacionQueNoVale';
import { NumeroDePaso } from './NumeroDePaso';
import { PasoElegirContrasena } from './PasoElegirContrasena';
import { useFormularioDeContrasenaNueva } from '../../compartido/formularios/useFormularioDeContrasenaNueva';
import { AnadirElCodigo } from '../../compartido/segundo-factor/AnadirElCodigo';
import { GuardarLosCodigos } from '../../compartido/segundo-factor/GuardarLosCodigos';
import { useFormularioDelPrimerCodigo } from '../../compartido/segundo-factor/useFormularioDelPrimerCodigo';
import { usePantallasDelMovil } from '../../compartido/segundo-factor/usePantallasDelMovil';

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
  const pantallas = usePantallasDelMovil(alTerminar);
  const codigo = useFormularioDelPrimerCodigo(terminar, pantallas.terminar);

  if (terminar.data) {
    return (
      <GuardarLosCodigos
        encabezado={<NumeroDePaso paso={3} />}
        titulo={
          <TextoSegunAncho
            enMovil="Guarda tus códigos"
            enOrdenador="Guarda tus códigos de recuperación"
          />
        }
        frase="¡Tu llave funciona! Son para entrar sin el móvil. Cada uno sirve una vez. No se vuelven a enseñar."
        textoDeSeguir="Ir a la oficina"
        codigos={terminar.data.codigos}
        alAcabar={irALaOficina}
      />
    );
  }
  if (yaHabiaTerminado) return <PaginaDeError fallo="altaTerminada" alPulsar={irALaOficina} />;

  const conFallo = elegir.error ? elegir : terminar;
  const fallo = elegirFalloDePantalla(conFallo.error);
  if (fallo?.fallo === 'enlaceQueNoVale') return <InvitacionQueNoVale error={conFallo.error} />;
  if (fallo) return <PaginaDeError {...fallo} alPulsar={conFallo.reset} />;
  if (elegir.data) {
    return (
      <AnadirElCodigo
        encabezado={<NumeroDePaso paso={2} />}
        titulo={
          <TextoSegunAncho enMovil="Añade tu móvil" enOrdenador="Añade el código a tu móvil" />
        }
        frase="Así, aunque alguien sepa tu contraseña, no entra."
        textoDeVolver="Elegir otra contraseña"
        secretoNuevo={elegir.data}
        formulario={codigo}
        pantallas={pantallas}
        alVolver={elegir.reset}
      />
    );
  }
  return <PasoElegirContrasena cuenta={cuenta} formulario={contrasena} />;
}
