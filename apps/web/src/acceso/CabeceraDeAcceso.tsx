interface PropiedadesCabeceraDeAcceso {
  titulo: string;
  frase: string;
}

export function CabeceraDeAcceso({ titulo, frase }: PropiedadesCabeceraDeAcceso) {
  return (
    <>
      <h1 className="text-3xl font-extrabold lateral:text-[2.125rem]/[1.15] text-balance">
        {titulo}
      </h1>
      <p className="mt-2 mb-5 text-balance text-tinta-suave justo:mb-4">{frase}</p>
    </>
  );
}
