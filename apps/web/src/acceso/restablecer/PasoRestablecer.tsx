import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { Button } from '../../compartido/interfaz/button';
import { PersonajeAsomado } from '../asomado/PersonajeAsomado';
import { useFocoDentro } from '../asomado/useFocoDentro';
import { AYUDA_DE_LA_CONTRASENA } from '../ayuda-de-la-contrasena';
import { CampoDelCodigo } from '../CampoDelCodigo';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { EnlaceQueNoVale } from './EnlaceQueNoVale';
import { useFormularioDeRestablecer } from './useFormularioDeRestablecer';

const CAMBIAR_DE_MEDIO = {
  movil: '¿Sin el móvil? Usa uno de recuperación',
  recuperacion: 'Usar el código del móvil',
} as const;

interface PropiedadesPasoRestablecer {
  secreto: string;
  alTerminar: () => void;
}

export function PasoRestablecer({ secreto, alTerminar }: PropiedadesPasoRestablecer) {
  const formulario = useFormularioDeRestablecer(secreto, alTerminar);
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  const { register, medio, estaEnviando, errorGeneral } = formulario;
  const fallo = elegirFalloDePantalla(errorGeneral);
  if (fallo?.fallo === 'enlaceQueNoVale') return <EnlaceQueNoVale />;
  if (fallo) return <PaginaDeError {...fallo} alPulsar={formulario.olvidarError} />;

  return (
    <MarcoDeAcceso
      titulo="Elige otra contraseña"
      frase="La nueva, un código y listo."
      asomado={
        <PersonajeAsomado
          personaje="kiro-asomado"
          tapado="kiro-sinmirar"
          debeTaparse={tieneElFoco}
        />
      }
    >
      <form
        noValidate
        onSubmit={(evento) => void formulario.enviar(evento)}
        className="flex flex-col gap-1"
      >
        <div {...vigilarElFoco}>
          <CampoContrasena
            etiqueta="Contraseña nueva"
            ayuda={AYUDA_DE_LA_CONTRASENA}
            autoComplete="new-password"
            error={formulario.errorDeLaContrasena}
            {...register('contrasena')}
          />
        </div>
        <CampoDelCodigo medio={medio} error={formulario.errorDelCodigo} {...register('codigo')} />
        <Button variant="suave" className="-mx-5 self-start" onClick={formulario.cambiarDeMedio}>
          {CAMBIAR_DE_MEDIO[medio]}
        </Button>
        <AvisoDelFormulario mensaje={errorGeneral ? redactarError(errorGeneral) : undefined} />
        <Button type="submit" className="mt-3" estaCargando={estaEnviando}>
          {estaEnviando ? 'Guardando…' : 'Cambiar la contraseña'}
        </Button>
      </form>
    </MarcoDeAcceso>
  );
}
