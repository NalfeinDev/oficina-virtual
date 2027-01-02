import { describe, expect, it } from 'vitest';

import { avisarSiTardaDemasiado, redactarLasMasLentas } from './contar-tiempos.ts';
import { leerPruebasMedidas } from './pruebas-medidas.ts';

const MINUTO = 60_000;

const probar = (title: string, ...duraciones: number[]) => ({
  title,
  file: 'panel.spec.ts',
  tests: [{ projectName: 'chromium', results: duraciones.map((duration) => ({ duration })) }],
});

describe('leerPruebasMedidas', () => {
  it('lee las de Vitest, con la ruta desde la raíz y sin inventar tiempos', () => {
    const informe = {
      testResults: [
        {
          name: '/casa/oficina/apps/web/src/una.test.ts',
          assertionResults: [
            { fullName: 'suma', duration: 12 },
            { fullName: 'saltada', duration: null },
          ],
        },
      ],
    };

    expect(leerPruebasMedidas('vitest', JSON.stringify(informe), '/casa/oficina/')).toEqual([
      { nombre: 'suma', donde: 'apps/web/src/una.test.ts', duracionEnMs: 12 },
      { nombre: 'saltada', donde: 'apps/web/src/una.test.ts', duracionEnMs: 0 },
    ]);
  });

  it('lee las de Playwright, también las agrupadas, y suma los intentos', () => {
    const informe = {
      suites: [{ specs: [probar('abre', 10)], suites: [{ specs: [probar('cierra', 20, 5)] }] }],
    };

    expect(leerPruebasMedidas('playwright', JSON.stringify(informe), '/')).toEqual([
      { nombre: 'abre', donde: 'panel.spec.ts, chromium', duracionEnMs: 10 },
      { nombre: 'cierra', donde: 'panel.spec.ts, chromium', duracionEnMs: 25 },
    ]);
  });
});

describe('redactarLasMasLentas', () => {
  it('enseña solo diez, de la más lenta a la más rápida', () => {
    const pruebas = Array.from({ length: 12 }, (_, i) => ({
      nombre: `prueba ${i}`,
      donde: 'aquí',
      duracionEnMs: i * 1000,
    }));

    const lineas = redactarLasMasLentas(pruebas).split('\n');

    expect(lineas).toHaveLength(11);
    expect(lineas[1]).toBe('  11,0 s  prueba 11 (aquí)');
    expect(lineas.at(-1)).toBe('  2,0 s  prueba 2 (aquí)');
  });

  it('si no hay tiempos, lo dice', () => {
    expect(redactarLasMasLentas([])).toBe('No hay tiempos de ninguna prueba.');
  });
});

describe('avisarSiTardaDemasiado', () => {
  it('con 20 minutos justos no avisa', () => {
    expect(avisarSiTardaDemasiado(20 * MINUTO)).toBeUndefined();
  });

  it('a partir de ahí dice cuánto ha tardado', () => {
    expect(avisarSiTardaDemasiado(23 * MINUTO)).toBe(
      'Aviso: ha tardado 23 minutos, más de los 20 previstos.',
    );
  });
});
