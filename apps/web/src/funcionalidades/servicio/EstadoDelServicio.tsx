interface PropiedadesEstadoDelServicio {
  situacion: 'pending' | 'success' | 'error';
  alReintentar: () => void;
}

export function EstadoDelServicio({ situacion, alReintentar }: PropiedadesEstadoDelServicio) {
  if (situacion === 'pending') return <p role="status">Comprobando si la oficina está abierta…</p>;
  if (situacion === 'success') return <p role="status">Todo funciona.</p>;

  return (
    <div role="alert">
      <p className="mb-4">No hemos podido conectar con la oficina. Prueba otra vez en un momento.</p>
      <button type="button" className="rounded border px-4 py-2" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  );
}
