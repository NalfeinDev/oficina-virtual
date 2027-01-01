interface PropiedadesTextoSegunAncho {
  enMovil: string;
  enOrdenador: string;
}

export function TextoSegunAncho({ enMovil, enOrdenador }: PropiedadesTextoSegunAncho) {
  return (
    <>
      <span className="md:hidden">{enMovil}</span>
      <span className="max-md:hidden">{enOrdenador}</span>
    </>
  );
}
