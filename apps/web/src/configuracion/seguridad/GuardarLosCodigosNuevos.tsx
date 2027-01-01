import { GuardarLosCodigos } from '../../compartido/segundo-factor/GuardarLosCodigos';

interface PropiedadesGuardarLosCodigosNuevos {
  codigos: string[];
  alAcabar: () => void;
}

export function GuardarLosCodigosNuevos({ codigos, alAcabar }: PropiedadesGuardarLosCodigosNuevos) {
  return (
    <GuardarLosCodigos
      enfocaElTitulo
      titulo="Guarda tus códigos nuevos"
      frase="Los de antes ya no valen. Cada uno sirve una vez. No se vuelven a enseñar."
      textoDeSeguir="Volver a Configuración"
      codigos={codigos}
      alAcabar={alAcabar}
    />
  );
}
