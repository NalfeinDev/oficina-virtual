import { DialogoDeConfirmar, type PropiedadesDialogoDeConfirmar } from '../DialogoDeConfirmar';
import { type Pregunta, redactarPregunta } from './preguntas';

interface PropiedadesDialogoDeLaPregunta extends Omit<
  PropiedadesDialogoDeConfirmar,
  'titulo' | 'tituloEnMovil' | 'deQue' | 'avisos' | 'boton'
> {
  pregunta: Pregunta | undefined;
}

export function DialogoDeLaPregunta({ pregunta, ...dialogo }: PropiedadesDialogoDeLaPregunta) {
  if (!pregunta) return null;

  return (
    <DialogoDeConfirmar
      {...dialogo}
      {...redactarPregunta(pregunta)}
      deQue={pregunta.acceso?.dispositivo}
    />
  );
}
