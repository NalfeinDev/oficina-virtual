export function CorreoParaElGestor({ correo }: { correo: string }) {
  return (
    <div className="absolute">
      <input
        type="email"
        name="correo"
        autoComplete="username"
        readOnly
        value={correo}
        aria-hidden
        tabIndex={-1}
        className="sr-only"
      />
    </div>
  );
}
