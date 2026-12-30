import { Button } from '../../compartido/interfaz/button';

interface PropiedadesEstadoDelServicio {
  situacion: 'pending' | 'success' | 'error';
  alReintentar: () => void;
}

export function EstadoDelServicio({ situacion, alReintentar }: PropiedadesEstadoDelServicio) {
  if (situacion === 'pending') return <output>Comprobando si la oficina está abierta…</output>;
  if (situacion === 'success') return <output>Todo funciona.</output>;

  return (
    <div role="alert">
      <p className="mb-4">
        No hemos podido conectar con la oficina. Prueba otra vez en un momento.
      </p>
      <Button onClick={alReintentar}>Reintentar</Button>
    </div>
  );
}
