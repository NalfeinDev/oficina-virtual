import { Escena } from '../compartido/ilustraciones/Escena';

export function EscenaSinConexionYaCargada() {
  return (
    <div hidden>
      <Escena nombre="hugo-conexion" fetchPriority="low" />
    </div>
  );
}
