import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

import { HorasElegidas } from './HorasElegidas';

it.each([
  ['01:30', undefined, /^A la 01:30/],
  ['13:00', undefined, /^A las 13:00/],
  ['23:30', 60, /^De 23:30 ?a ?00:30/],
])('a las %s con %s minutos se lee bien', (hora, duracion, frase) => {
  const { container } = render(
    <HorasElegidas
      hora={hora}
      duracion={duracion}
      escribiendo={undefined}
      campo={null}
      alEscribir={() => {}}
      alElegir={() => {}}
    />,
  );
  expect(container.textContent?.replace(/(A las?|De)(?=\d)/, '$1 ')).toMatch(frase);
});
