import { describe, expect, it } from 'vitest';

import { guardar, verHasta } from '../../../pruebas/guardadas-de-prueba';
import type { Tarea, TareaNueva } from '../tarea';
import { completar, crearTarea, deshacer, pasarAHoy } from './cambios';
import { estaEnMarcha } from './en-marcha';
import { pedirElDia, pedirLasDeAlgunDia, pedirLasDelDia } from './repartir';
import { calcularSiguiente } from '@oficina/contratos/tareas/repetir';

const HOY = '2027-01-02';
const AHORA = { dia: HOY, hora: '12:00' };

const crear = (datos: Partial<TareaNueva> = {}): Tarea =>
  crearTarea({
    texto: 'Algo',
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  });
const leerTextos = (tareas: Tarea[]) => tareas.map(({ texto }) => texto);

describe('cuándo toca la siguiente', () => {
  it.each([
    ['2027-01-01', 'dia', '2027-01-02', '2027-01-03'],
    ['2026-12-28', 'semana', '2027-01-02', '2027-01-04'],
    ['2026-12-26', 'semana', '2027-01-02', '2027-01-09'],
    ['2026-12-31', 'mes', '2026-12-31', '2027-01-31'],
    ['2026-12-31', 'mes', '2027-01-31', '2027-02-28'],
    ['2026-12-31', 'mes', '2027-02-28', '2027-03-31'],
    ['2026-12-31', 'mes', '2027-02-10', '2027-02-28'],
    ['2026-12-05', 'mes', '2027-01-02', '2027-01-05'],
  ] as const)('desde el %s, cada %s, después del %s: el %s', (desde, cada, despues, toca) => {
    expect(calcularSiguiente(desde, cada, despues)).toBe(toca);
  });
});

describe('completar', () => {
  it('apunta el día y la hora, y no toca las demás', () => {
    const [una, otra] = [crear(), crear()];
    const cuando = { hechaEl: HOY, hechaALas: '12:00' };

    expect(completar(guardar(una, otra), una.id, cuando)).toEqual(
      guardar({ ...una, ...cuando }, otra),
    );
  });

  it('una ya hecha se queda como estaba, y una que no está no cambia nada', () => {
    const guardadas = guardar({ ...crear(), id: 'hecha', hechaEl: '2027-01-01' });

    expect(completar(guardadas, 'hecha', { hechaEl: HOY })).toEqual(guardadas);
    expect(completar(guardadas, 'no está', { hechaEl: HOY })).toBe(guardadas);
  });

  it('si se repite, queda la siguiente', () => {
    const serie = crear({ dia: '2026-12-31', hora: '09:00', repeticion: 'semana' });
    const hechas = completar(guardar(serie), `${serie.id}@2026-12-31`, { hechaEl: HOY });

    expect(verHasta(hechas, '2027-01-10')).toMatchObject([
      { dia: '2026-12-31', hechaEl: HOY },
      { dia: '2027-01-07', hora: '09:00' },
    ]);
  });

  it('se deshace sin dejar rastro', () => {
    const [serie, otra] = [crear({ repeticion: 'dia' }), crear()];
    const id = `${serie.id}@${HOY}`;

    expect(deshacer(completar(guardar(serie, otra), id, { hechaEl: HOY }), id)).toEqual(
      guardar(serie, otra),
    );
  });
});

describe('pasar a hoy', () => {
  it.each([
    ['10:00', undefined],
    ['18:00', '18:00'],
  ])('de las %s queda %s', (hora, queda) => {
    const [tarea, otra] = [crear({ dia: '2026-12-31', hora }), crear()];

    expect(pasarAHoy(guardar(tarea, otra), [tarea.id], AHORA)).toEqual(
      guardar({ ...tarea, dia: HOY, hora: queda, estabaPara: '2026-12-31' }, otra),
    );
  });
});

describe('el reparto', () => {
  const hecha = crear({ texto: 'hecha hoy, de ayer', dia: '2027-01-01' });
  const tareas = [
    crear({ texto: 'sin hora' }),
    crear({ texto: 'a las 17', hora: '17:00' }),
    crear({ texto: 'a las 9', hora: '09:00' }),
    crear({ texto: 'del jueves', dia: '2026-12-31' }),
    crear({ texto: 'del martes', dia: '2026-12-29' }),
    crear({ texto: 'el lunes', dia: '2027-01-04' }),
    crear({ texto: 'mañana', dia: '2027-01-03' }),
    crear({ texto: 'algún día', dia: undefined }),
    { ...hecha, hechaEl: HOY },
  ];

  const pedir = (dia: string) => {
    const { pendientes, pasadas, hechas, cuantasHechas } = pedirElDia(tareas, dia, AHORA);
    return [leerTextos(pendientes), leerTextos(pasadas), leerTextos(hechas), cuantasHechas];
  };

  it('hoy va por hora, con lo que se pasó aparte', () => {
    expect(pedir(HOY)).toEqual([
      ['a las 9', 'a las 17', 'sin hora'],
      ['del martes', 'del jueves'],
      ['hecha hoy, de ayer'],
      1,
    ]);
  });

  it('otro día solo tiene lo suyo', () => {
    expect(pedir('2026-12-31')).toEqual([[], ['del jueves'], [], 0]);
    expect(pedir('2027-01-04')).toEqual([['el lunes'], [], [], 0]);
  });

  it('la que se está celebrando sigue en su sitio, pero ya cuenta como hecha', () => {
    const reciente = { ...crear({ texto: 'recién hecha' }), hechaEl: HOY };

    expect(pedirElDia([reciente], HOY, AHORA, reciente.id)).toEqual({
      pendientes: [reciente],
      pasadas: [],
      hechas: [],
      cuantasHechas: 1,
    });
  });

  it('cada cosa sale en su sitio', () => {
    expect(leerTextos(pedirLasDeAlgunDia(tareas))).toEqual(['algún día']);
    expect(leerTextos(pedirLasDelDia(tareas, '2026-12-31'))).toEqual(['del jueves']);
    expect(leerTextos(pedirLasDelDia(tareas, '2027-01-01'))).toEqual([]);
  });
});

describe('lo que ya ha empezado', () => {
  const MEDIANOCHE = { dia: HOY, hora: '00:30' };
  const fiesta = {
    ...crear({ texto: 'fiesta', dia: '2027-01-01', hora: '22:00' }),
    duracion: 180,
  };

  it.each([
    ['2027-01-01', '21:59', false],
    ['2027-01-01', '22:00', true],
    [HOY, '00:59', true],
    [HOY, '01:00', false],
    ['2027-01-03', '00:30', false],
  ])('el %s a las %s: %s', (dia, hora, enMarcha) => {
    expect(estaEnMarcha(fiesta, { dia, hora })).toBe(enMarcha);
  });

  it('sin hora de fin, o ya hecha, no está en marcha', () => {
    expect(estaEnMarcha({ ...fiesta, duracion: undefined }, MEDIANOCHE)).toBe(false);
    expect(estaEnMarcha({ ...fiesta, hechaEl: HOY }, MEDIANOCHE)).toBe(false);
  });

  it('si empezó ayer y sigue, es de hoy y no se ha quedado', () => {
    expect(
      pedirElDia([crear({ texto: 'a las 9', hora: '09:00' }), fiesta], HOY, MEDIANOCHE),
    ).toMatchObject({
      pendientes: [fiesta, { texto: 'a las 9' }],
      pasadas: [],
    });
  });
});
