export function NotaDelSitio() {
  return (
    <p className="px-4 text-detalle leading-5 text-tinta-suave">
      El sitio se calcula por la conexión y puede fallar, sobre todo con los datos del móvil. Datos
      de{' '}
      <a
        href="https://db-ip.com"
        target="_blank"
        rel="noreferrer"
        className="font-medium text-principal underline"
      >
        DB-IP.com
      </a>
    </p>
  );
}
