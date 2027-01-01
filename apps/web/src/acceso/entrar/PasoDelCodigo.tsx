import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { PersonajeAsomado } from '../asomado/PersonajeAsomado';
import { CampoDelCodigo } from '../CampoDelCodigo';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import type { usePasoDeEntrar } from './usePasoDeEntrar';
import { useFormularioDelCodigo } from './useFormularioDelCodigo';

const FRASES = {
  movil: 'Ya casi estás. Solo me falta el código de tu móvil.',
  recuperacion: 'No pasa nada, para eso están los códigos que guardaste.',
} as const;

type PropiedadesPasoDelCodigo = Pick<
  ReturnType<typeof usePasoDeEntrar>,
  'irALaOficina' | 'avisarDeQueHaCaducado' | 'volverALaContrasena'
>;

export function PasoDelCodigo({ volverALaContrasena, ...destinos }: PropiedadesPasoDelCodigo) {
  const formulario = useFormularioDelCodigo(destinos);
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={olvidarError} />;

  return (
    <MarcoDeAcceso
      titulo="Confirma que eres tú"
      frase={FRASES[formulario.medio]}
      asomado={<PersonajeAsomado personaje="kiro-asomado" />}
    >
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-2">
        <CampoConAviso aviso={error ? redactarError(error) : undefined}>
          <CampoDelCodigo
            medio={formulario.medio}
            error={errors.codigo?.message}
            {...register('codigo')}
          />
        </CampoConAviso>
        <Casilla etiqueta="Confiar en este dispositivo durante 30 días" {...register('confiar')} />
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
      <div className="-mx-5 flex flex-wrap justify-between">
        <Button variant="suave" onClick={formulario.cambiarDeMedio}>
          {formulario.medio === 'movil' ? 'No tengo el móvil' : 'Usar el código del móvil'}
        </Button>
        <Button variant="suave" onClick={volverALaContrasena}>
          Volver atrás
        </Button>
      </div>
    </MarcoDeAcceso>
  );
}
