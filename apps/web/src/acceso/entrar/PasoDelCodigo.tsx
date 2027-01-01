import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { CampoDelCodigo } from '../../compartido/formularios/CampoDelCodigo';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import type { usePasoDeEntrar } from './usePasoDeEntrar';
import { useFormularioDelCodigo } from './useFormularioDelCodigo';

const TEXTOS = {
  movil: {
    frase: 'Escribe el código de 6 cifras de tu móvil.',
    cambiarDeMedio: 'No tengo el móvil',
  },
  recuperacion: {
    frase: 'Escribe uno de tus códigos de recuperación.',
    cambiarDeMedio: 'Usar el móvil',
  },
} as const;

type PropiedadesPasoDelCodigo = Pick<
  ReturnType<typeof usePasoDeEntrar>,
  'irALaOficina' | 'contarQueHaUsadoUnCodigo' | 'avisarDeQueHaCaducado' | 'volverALaContrasena'
>;

export function PasoDelCodigo({ volverALaContrasena, ...destinos }: PropiedadesPasoDelCodigo) {
  const formulario = useFormularioDelCodigo(destinos);
  const { control, register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={olvidarError} />;

  const { frase, cambiarDeMedio } = TEXTOS[formulario.medio];

  return (
    <MarcoDeAcceso
      titulo="Confirma que eres tú"
      frase={frase}
      asomado={<PersonajeAsomado personaje="kiro-asomado" />}
    >
      <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
        <Casilla etiqueta="No pedirme el código aquí durante 30 días" {...register('confiar')} />
        <CampoConAviso aviso={error ? redactarError(error) : undefined}>
          <CampoDelCodigo
            control={control}
            name="codigo"
            medio={formulario.medio}
            etiquetaOculta
            error={errors.codigo?.message}
            estaComprobando={estaEnviando}
            haFallado={formulario.haFallado}
            alCompletar={() => enviar()}
          />
        </CampoConAviso>
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="suave" className="px-2" onClick={formulario.cambiarDeMedio}>
          {cambiarDeMedio}
        </Button>
        <Button variant="suave" className="px-2" onClick={volverALaContrasena}>
          Volver
        </Button>
      </div>
    </MarcoDeAcceso>
  );
}
