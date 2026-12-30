import { PantallaDeError } from '../../compartido/errores/PantallaDeError';

interface PropiedadesEstadoDelServicio {
  situacion: 'pending' | 'success' | 'error';
  alReintentar: () => void;
}

export function EstadoDelServicio({ situacion, alReintentar }: PropiedadesEstadoDelServicio) {
  if (situacion === 'pending') return <output>Comprobando si la oficina está abierta…</output>;
  if (situacion === 'success') return <output>Todo funciona.</output>;

  return <PantallaDeError fallo="sinConexion" alPulsar={alReintentar} />;
}
