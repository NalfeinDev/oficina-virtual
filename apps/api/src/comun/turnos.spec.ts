import { expect, it } from 'vitest';

import { Turnos } from './turnos.js';

const esperarUnPoco = () => new Promise((resolver) => setImmediate(resolver));

it('no pasan más de los permitidos a la vez, y todos terminan', async () => {
  const turnos = new Turnos({ aLaVez: 2, enEspera: 3 });
  let dentro = 0;
  let maximo = 0;
  const tarea = async (numero: number) => {
    dentro += 1;
    maximo = Math.max(maximo, dentro);
    await esperarUnPoco();
    dentro -= 1;
    return numero;
  };

  const resultados = await Promise.all(
    [1, 2, 3, 4, 5].map((numero) => turnos.ejecutar(() => tarea(numero))),
  );

  expect(resultados).toEqual([1, 2, 3, 4, 5]);
  expect(maximo).toBe(2);
});

it('con la cola llena rechaza sin ejecutar, y después vuelve a admitir', async () => {
  const turnos = new Turnos({ aLaVez: 1, enEspera: 1 });
  const admitidas = [turnos.ejecutar(esperarUnPoco), turnos.ejecutar(esperarUnPoco)];

  await expect(turnos.ejecutar(esperarUnPoco)).rejects.toMatchObject({
    codigo: 'SERVICIO_OCUPADO',
  });
  await Promise.all(admitidas);
  await expect(turnos.ejecutar(async () => 'dentro')).resolves.toBe('dentro');
});

it('una tarea que falla deja libre su turno', async () => {
  const turnos = new Turnos({ aLaVez: 1, enEspera: 0 });

  await expect(turnos.ejecutar(() => Promise.reject(new Error('rota')))).rejects.toThrow('rota');
  await expect(turnos.ejecutar(async () => 'dentro')).resolves.toBe('dentro');
});
