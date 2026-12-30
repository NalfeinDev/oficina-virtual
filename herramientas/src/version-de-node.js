export function comprobarVersion(actual, necesaria) {
  if (actual.split('.')[0] === necesaria.split('.')[0]) return;
  process.stderr.write(
    '\n✖ Hace falta Node ' +
      necesaria +
      ' y estás usando la ' +
      actual +
      '.\n' +
      '  Con fnm: fnm install ' +
      necesaria +
      ' && fnm use ' +
      necesaria +
      '\n\n',
  );
  process.exitCode = 1;
}
