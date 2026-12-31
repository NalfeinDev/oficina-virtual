import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import { redactarError } from '../../compartido/api/contar-fallos';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Campo } from '../../compartido/formularios/Campo';
import { Button } from '../../compartido/interfaz/button';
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
      <AvisoDelFormulario mensaje={errorGeneral ? redactarError(errorGeneral) : undefined} />
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
        <Campo
          etiqueta="Escribe el código que te sale"
          ayuda="Son 6 cifras y cambian cada 30 segundos."
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          className="text-xl tracking-widest"
          error={errorDelCodigo}
          {...campoDelCodigo}
        />
        <Button type="submit" disabled={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Comprobar el código'}
        </Button>
      </form>
      <Button variant="suave" onClick={alVolver}>
        Elegir otra contraseña
      </Button>
    </MarcoDeAcceso>
  );
}
