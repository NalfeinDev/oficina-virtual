import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { redactarError } from '../../compartido/api/contar-fallos';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Button } from '../../compartido/interfaz/button';
import { CIFRAS_GRANDES } from '../cifras-grandes';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { AnadirAlMovil } from './AnadirAlMovil';
import { NumeroDePaso } from './NumeroDePaso';
import type { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';

interface PropiedadesPasoAnadirElCodigo {
  secretoNuevo: SecretoNuevo;
  formulario: ReturnType<typeof useFormularioDelPrimerCodigo>;
  alVolver: () => void;
}

export function PasoAnadirElCodigo({
  secretoNuevo,
  formulario,
  alVolver,
}: PropiedadesPasoAnadirElCodigo) {
  const { campoDelCodigo, enviar, estaEnviando, errorDelCodigo, errorGeneral } = formulario;

  return (
    <MarcoDeAcceso
      titulo="Añade el código a tu móvil"
      frase="La segunda llave la lleva tu móvil. Así, aunque alguien sepa tu contraseña, no entra."
    >
      <NumeroDePaso paso={2} />
      <AnadirAlMovil secretoNuevo={secretoNuevo} />
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-1">
        <CampoConAviso aviso={errorGeneral ? redactarError(errorGeneral) : undefined}>
          <Campo
            etiqueta="Escribe el código que te sale"
            ayuda="Son 6 cifras y cambian cada 30 segundos."
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            className={CIFRAS_GRANDES}
            error={errorDelCodigo}
            {...campoDelCodigo}
          />
        </CampoConAviso>
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Comprobar el código'}
        </Button>
      </form>
      <Button variant="suave" onClick={alVolver}>
        Elegir otra contraseña
      </Button>
    </MarcoDeAcceso>
  );
}
