import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ejecutarPartesALaVez,
  ejecutarYContar,
  parteDePnpm,
  type Parte,
  redactarResumen,
} from './partes.ts';

function parte(nombre: string, codigo: number | null, despuesDe?: string[]) {
  return {
    nombre,
    ejecutar: vi.fn<Parte['ejecutar']>(() =>
      Promise.resolve({ codigo, salida: `salida de ${nombre}` }),
    ),
    ...(despuesDe && { despuesDe }),
  } satisfies Parte;
}

async function contar(partes: Parte[]): Promise<string> {
  const escribir = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  await ejecutarYContar(partes);
  return escribir.mock.calls.map(([texto]) => String(texto)).join('');
}

describe('ejecutarPartesALaVez', () => {
  it('lanza a la vez lo que no depende de nada', async () => {
    const empezadas: string[] = [];
    const { promise: espera, resolve: soltar } = Promise.withResolvers<void>();
    const lenta = (nombre: string): Parte => ({
      nombre,
      ejecutar: async () => {
        empezadas.push(nombre);
        await espera;
        return { codigo: 0, salida: '' };
      },
    });

    const resultado = ejecutarPartesALaVez([lenta('a'), lenta('b')], () => {});
    await vi.waitFor(() => expect(empezadas).toEqual(['a', 'b']));
    soltar();

    expect((await resultado).map(({ estado }) => estado)).toEqual(['bien', 'bien']);
  });

  it('no ejecuta lo que depende de algo que ha fallado, pero sí lo demás', async () => {
    const dependiente = parte('dependiente', 0, ['rota']);

    const terminadas = await ejecutarPartesALaVez(
      [parte('rota', 1), dependiente, parte('nieta', 0, ['dependiente']), parte('suelta', 0)],
      () => {},
    );

    expect(terminadas.map(({ estado }) => estado)).toEqual([
      'mal',
      'sin ejecutar',
      'sin ejecutar',
      'bien',
    ]);
    expect(dependiente.ejecutar).not.toHaveBeenCalled();
  });

  it('da por mala una parte que termina por una señal', async () => {
    const [terminada] = await ejecutarPartesALaVez([parte('cortada', null)], () => {});

    expect(terminada?.estado).toBe('mal');
  });

  it('avisa si una parte depende de otra que no va antes', () => {
    expect(() => ejecutarPartesALaVez([parte('a', 0, ['b']), parte('b', 0)], () => {})).toThrow(
      '"a" depende de "b"',
    );
  });
});

describe('ejecutarYContar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
  });

  it('si todo pasa, no enseña las salidas ni termina con error', async () => {
    const texto = await contar([parte('a', 0)]);

    expect(texto).not.toContain('salida de a');
    expect(texto).toContain('Todo en verde');
    expect(process.exitCode).toBeUndefined();
  });

  it('si algo falla, enseña solo su salida y termina con error', async () => {
    const texto = await contar([parte('a', 0), parte('b', 1)]);

    expect(texto).toContain('salida de b');
    expect(texto).not.toContain('salida de a');
    expect(process.exitCode).toBe(1);
  });

  it('una orden de pnpm que no existe cuenta como fallo', async () => {
    await contar([parteDePnpm('inventada', ['orden-que-no-existe'])]);

    expect(process.exitCode).toBe(1);
  });
});

describe('redactarResumen', () => {
  const base = { salida: '', duracionEnMs: 1234 };

  it('dice cuánto ha tardado cada parte cuando todo pasa', () => {
    const resumen = redactarResumen(
      [
        { ...base, nombre: 'Lint', estado: 'bien' },
        { ...base, nombre: 'Tipos largos', estado: 'bien' },
      ],
      2000,
    );

    expect(resumen).toBe(
      'Resumen\n  ✔ Lint          1,2 s\n  ✔ Tipos largos  1,2 s\n\nTodo en verde en 2,0 s',
    );
  });

  it('cuenta como no pasado tanto lo que falla como lo que no se ejecuta', () => {
    const resumen = redactarResumen(
      [
        { ...base, nombre: 'A', estado: 'mal' },
        { ...base, nombre: 'B', estado: 'sin ejecutar' },
        { ...base, nombre: 'C', estado: 'bien' },
      ],
      2000,
    );

    expect(resumen).toContain('✖ A  1,2 s');
    expect(resumen).toContain('– B  sin ejecutar');
    expect(resumen).toContain('No ha pasado: 2 de 3');
  });
});
