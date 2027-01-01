import { BloqueDeCambio } from '../BloqueDeCambio';

export function Movil() {
  return (
    <BloqueDeCambio
      cambio="movil"
      titulo="Código del móvil"
      explicacion="El de 6 cifras que te pido al entrar, además de la contraseña."
      boton="Cambiar de móvil o de aplicación"
      alHacerlo="Móvil cambiado. Borra la oficina del antiguo: sus códigos ya no valen. Se han cerrado las demás sesiones."
    />
  );
}
