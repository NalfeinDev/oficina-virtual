// En JavaScript sencillo a propósito: tiene que funcionar justo con el Node equivocado.
import { readFileSync } from 'node:fs';

const necesaria = readFileSync(new URL('../../.node-version', import.meta.url), 'utf8').trim();
const actual = process.versions.node;

if (actual.split('.')[0] !== necesaria.split('.')[0]) {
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
  process.exit(1);
}
