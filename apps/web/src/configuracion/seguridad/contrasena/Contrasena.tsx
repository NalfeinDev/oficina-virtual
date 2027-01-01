import { BloqueDeCambio } from '../BloqueDeCambio';

export function Contrasena() {
  return (
    <BloqueDeCambio
      cambio="contrasena"
      titulo="Contraseña"
      explicacion="La que usas para entrar en tu oficina."
      boton="Cambiar la contraseña"
      alHacerlo="Contraseña cambiada. Se han cerrado las demás sesiones, y la próxima vez que entres te pediré también el código."
    />
  );
}
