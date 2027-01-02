import { ArrowLeft } from 'lucide-react';
import { Link, type To } from 'react-router';

export function EnlaceDeVolver({ a, texto }: { a: To; texto: string }) {
  return (
    <Link
      to={a}
      aria-label={texto}
      className="relative -ml-1 shrink-0 rounded-pequenio text-principal outline-principal after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-1/2 hover:text-principal-pulsado focus-visible:outline-3"
    >
      <ArrowLeft aria-hidden className="size-6" />
    </Link>
  );
}
