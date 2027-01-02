import { Link } from 'react-router';

export function HeOlvidadoLaContrasena() {
  return (
    <Link
      to="/contrasena-olvidada"
      className="flex min-h-toque items-center self-center rounded-base text-base font-bold text-principal underline decoration-2 underline-offset-4 outline-principal hover:text-principal-pulsado focus-visible:outline-3"
    >
      He olvidado la contraseña
    </Link>
  );
}
