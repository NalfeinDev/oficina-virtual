import { describe, expect, it } from 'vitest';

import { entenderFrase } from './entender-frase';

const SABADO = { dia: '2027-01-02', hora: '12:00' };
const entender = (frase: string, ahora = SABADO) => {
  const { texto, dia, hora, repeticion } = entenderFrase(frase, ahora);
  return [texto, dia, hora, repeticion];
};

describe('la frase del encargo', () => {
  it('se parte en texto, día y hora', () => {
    expect(entenderFrase('dentista el martes a las 5', SABADO)).toEqual({
      texto: 'Dentista',
      dia: '2027-01-05',
      hora: '17:00',
      duracion: undefined,
      repeticion: undefined,
    });
  });
});

describe('la hora', () => {
  it.each([
    ['dentista mañana a las 5', '17:00'],
    ['dentista mañana a las cinco y media', '17:30'],
    ['dentista mañana a las 5 menos cuarto', '16:45'],
    ['dentista mañana a la una', '13:00'],
    ['dentista mañana a la una menos cuarto', '12:45'],
    ['dentista mañana a las 7', '19:00'],
    ['dentista mañana a las 8', '08:00'],
    ['dentista mañana a las 12', '12:00'],
    ['dentista mañana a las 5 de la mañana', '05:00'],
    ['dentista mañana a las 05:00', '05:00'],
    ['dentista mañana a las 9 de la noche', '21:00'],
    ['dentista mañana a las 12 de la noche', '23:59'],
    ['dentista mañana a las 2 de la noche', '02:00'],
    ['dentista mañana a las 12 de la madrugada', '00:00'],
    ['dentista mañana a las 11 de la tarde', '23:00'],
    ['dentista mañana por la noche a las 9', '21:00'],
    ['dentista mañana a las 17.30', '17:30'],
    ['dentista mañana 17:00', '17:00'],
    ['dentista mañana 9:15h', '09:15'],
    ['dentista mañana 17h', '17:00'],
    ['dentista mañana 5pm', '17:00'],
    ['dentista mañana 12 am', '00:00'],
    ['dentista mañana a las 6 a.m.', '06:00'],
    ['dentista mañana al mediodía', '12:00'],
    ['dentista mañana de las 5 a las 6', '17:00'],
    ['dentista mañana sobre las 10 en punto', '10:00'],
  ])('«%s» es a las %s', (frase, hora) => {
    expect(entender(frase)).toEqual(['Dentista', '2027-01-03', hora, undefined]);
  });

  it('una cena a las 9 es por la noche', () => {
    expect(entender('cena con Lucía el viernes a las 9')).toEqual([
      'Cena con Lucía',
      '2027-01-08',
      '21:00',
      undefined,
    ]);
  });

  it('hoy a las 9, si ya es mediodía, es esta noche', () => {
    expect(entender('llamar a Lucía hoy a las 9')[2]).toBe('21:00');
    expect(entender('llamar a Lucía hoy a las 9', { ...SABADO, hora: '08:00' })[2]).toBe('09:00');
  });

  it('sin día, es hoy, o mañana si ya ha pasado', () => {
    expect(entender('llamar a las 5')[1]).toBe('2027-01-02');
    expect(entender('llamar a las 12')[1]).toBe('2027-01-03');
    expect(entender('llamar a las 9', { dia: '2026-12-31', hora: '10:00' })[1]).toBe('2027-01-01');
  });

  it.each(['quedar a las 25', 'estudiar 2 horas', 'ver el capítulo 3', 'comprar 4 yogures'])(
    '«%s» no lleva hora, y es para hoy',
    (frase) => {
      expect(entender(frase).slice(1)).toEqual([SABADO.dia, undefined, undefined]);
    },
  );
});

describe('el día', () => {
  it.each([
    ['pan hoy', '2027-01-02'],
    ['pan para mañana', '2027-01-03'],
    ['pan pasado mañana', '2027-01-04'],
    ['pan el sábado', '2027-01-02'],
    ['pan el sábado que viene', '2027-01-09'],
    ['pan el próximo lunes', '2027-01-04'],
    ['pan el miercoles', '2027-01-06'],
    ['pan el martes de la semana que viene', '2027-01-05'],
    ['pan el martes 12', '2027-01-12'],
    ['pan la semana que viene', '2027-01-04'],
    ['pan el mes que viene', '2027-02-01'],
    ['pan este fin de semana', '2027-01-02'],
    ['pan a final de mes', '2027-01-31'],
    ['pan dentro de 3 días', '2027-01-05'],
    ['pan en dos semanas', '2027-01-16'],
    ['pan dentro de un mes', '2027-02-02'],
    ['pan el 15', '2027-01-15'],
    ['pan el día 1', '2027-02-01'],
    ['pan el 31', '2027-01-31'],
    ['pan el 15 de marzo', '2027-03-15'],
    ['pan el 1 de enero', '2028-01-01'],
    ['pan el lunes 15 de marzo de 2027', '2027-03-15'],
    ['pan 15/3', '2027-03-15'],
    ['pan el 15-03-2028', '2028-03-15'],
  ])('«%s» es el %s', (frase, dia) => {
    expect(entender(frase)).toEqual(['Pan', dia, undefined, undefined]);
  });

  it('el día de la semana que es hoy salta a la siguiente si la hora ha pasado', () => {
    expect(entender('pan el sábado a las 11')[1]).toBe('2027-01-09');
    expect(entender('pan el sábado a las 6')[1]).toBe('2027-01-02');
  });

  it('el 30 de un mes que no lo tiene es el del siguiente', () => {
    expect(entender('pan el 30', { dia: '2027-01-31', hora: '12:00' })[1]).toBe('2027-03-30');
  });

  it('el fin de semana, en domingo, es hoy', () => {
    expect(entender('pan el finde', { dia: '2027-01-03', hora: '12:00' })[1]).toBe('2027-01-03');
  });

  it.each(['pan el 31 de febrero', 'comprar 1/2 kilo de arroz', 'pan'])(
    '«%s» no dice el día: es para hoy',
    (frase) => {
      expect(entender(frase)[1]).toBe(SABADO.dia);
    },
  );

  it('«algún día» no tiene día', () => {
    expect(entender('pan algún día')[1]).toBeUndefined();
  });

  it('«esta tarde» es hoy, y sin hora se queda en el texto', () => {
    expect(entender('llamar a Lucía esta tarde')).toEqual([
      'Llamar a Lucía esta tarde',
      '2027-01-02',
      undefined,
      undefined,
    ]);
    expect(entender('llamar a Lucía mañana por la mañana').slice(0, 2)).toEqual([
      'Llamar a Lucía por la mañana',
      '2027-01-03',
    ]);
  });
});

describe('lo que se repite', () => {
  it.each([
    ['regar todos los días', 'Regar', '2027-01-02', undefined, 'dia'],
    ['regar cada día a las 9', 'Regar', '2027-01-03', '09:00', 'dia'],
    ['regar cada noche a las 10', 'Regar', '2027-01-02', '22:00', 'dia'],
    ['regar cada semana', 'Regar', '2027-01-02', undefined, 'semana'],
    ['regar los lunes', 'Regar', '2027-01-04', undefined, 'semana'],
    ['regar todos los sábados a las 11', 'Regar', '2027-01-09', '11:00', 'semana'],
    ['regar cada mes', 'Regar', '2027-01-02', undefined, 'mes'],
    ['regar el 5 de cada mes', 'Regar', '2027-01-05', undefined, 'mes'],
    ['regar todos los días 5', 'Regar', '2027-01-05', undefined, 'mes'],
    ['regar cada mes el 5', 'Regar', '2027-01-05', undefined, 'mes'],
    ['regar cada semana el jueves', 'Regar', '2027-01-07', undefined, 'semana'],
  ])('%s', (frase, ...entendido) => {
    expect(entender(frase)).toEqual(entendido);
  });
});

describe('varios días y hasta cuándo', () => {
  it.each([
    ['regar de lunes a viernes', '2027-01-04', { dias: [0, 1, 2, 3, 4] }],
    ['regar de viernes a lunes', '2027-01-02', { dias: [0, 4, 5, 6] }],
    ['regar los lunes y jueves', '2027-01-04', { dias: [0, 3] }],
    ['regar cada martes, jueves y los sábados', '2027-01-02', { dias: [1, 3, 5] }],
    ['regar cada semana hasta junio', '2027-01-02', { hasta: '2027-06-30' }],
    ['regar cada día hasta el 15 de marzo', '2027-01-02', { hasta: '2027-03-15' }],
    ['regar cada día hasta el 1 de enero', '2027-01-02', { hasta: '2028-01-01' }],
    ['regar cada mes hasta finales de febrero de 2028', '2027-01-02', { hasta: '2028-02-29' }],
    ['regar los lunes y jueves hasta mayo', '2027-01-04', { dias: [0, 3], hasta: '2027-05-31' }],
  ])('%s', (frase, dia, pauta) => {
    expect(entenderFrase(frase, SABADO)).toMatchObject({ texto: 'Regar', dia, pauta });
  });

  it('si hoy es uno de sus días pero la hora ya pasó, empieza el siguiente', () => {
    expect(entenderFrase('regar los lunes y sábados a las 11', SABADO).dia).toBe('2027-01-04');
  });
});

describe('el texto', () => {
  it('no pierde lo que hay a los dos lados de la fecha', () => {
    expect(entender('el martes a las 5 dentista con Ñoño')).toEqual([
      'Dentista con Ñoño',
      '2027-01-05',
      '17:00',
      undefined,
    ]);
    expect(entender('comprar pan, mañana')[0]).toBe('Comprar pan');
  });

  it.each([
    ['', ''],
    ['   ', ''],
    ['mañana a las 5', ''],
    ['comprar 🍞 mañana', 'Comprar 🍞'],
  ])('«%s» deja «%s»', (frase, texto) => {
    expect(entender(frase)[0]).toBe(texto);
  });
});

describe('con un día ya elegido', () => {
  it.each([
    ['pan', '2027-01-05', '2027-01-05', undefined],
    ['pan a las 10', '2027-01-05', '2027-01-05', '10:00'],
    ['pan a las 9', '2027-01-02', '2027-01-02', '21:00'],
    ['pan mañana a las 9', '2027-01-02', '2027-01-03', '09:00'],
    ['pan el jueves', '2027-01-05', '2027-01-07', undefined],
    ['pan algún día', '2027-01-05', undefined, undefined],
  ])('«%s», con el %s elegido', (frase, elegido, dia, hora) => {
    expect(entenderFrase(frase, SABADO, elegido)).toMatchObject({ texto: 'Pan', dia, hora });
  });
});

describe('de tal hora a tal hora', () => {
  it.each([
    ['clase mañana de 5 a 7', '17:00', 120],
    ['clase mañana de 17:00 a 18:30', '17:00', 90],
    ['clase mañana 17:00 - 18:30', '17:00', 90],
    ['clase mañana a las 5 durante una hora', '17:00', 60],
    ['clase mañana a las 5 durante 2 horas', '17:00', 120],
    ['clase mañana a las 5 durante hora y media', '17:00', 90],
    ['clase mañana a las 5 durante una hora y cuarto', '17:00', 75],
    ['clase mañana a las 5 durante media hora', '17:00', 30],
    ['clase mañana a las 5 durante 45 minutos', '17:00', 45],
    ['clase mañana de 10 de la noche a 1', '22:00', 180],
    ['clase mañana de 10 a 12 de la noche', '22:00', 119],
    ['clase mañana de las 5 a las 6', '17:00', 60],
    ['clase mañana desde las 5 hasta las 6 y media', '17:00', 90],
    ['clase mañana de 5 a 7 de la tarde', '17:00', 120],
    ['clase mañana de 5 a 7 de la mañana', '05:00', 120],
    ['clase mañana de 10 a 1 de la tarde', '10:00', 180],
    ['clase mañana de 9 a 2', '09:00', 300],
    ['clase mañana por la noche de 9 a 11', '21:00', 120],
    ['clase mañana de 9 menos cuarto a 9', '08:45', 15],
    ['clase de 5 a 7 mañana', '17:00', 120],
    ['clase mañana de 17:00 a 17:00', '17:00', undefined],
  ])('«%s» empieza a las %s y dura %s', (frase, hora, duracion) => {
    expect(entenderFrase(frase, SABADO)).toMatchObject({
      texto: 'Clase',
      dia: '2027-01-03',
      hora,
      duracion,
    });
  });

  it.each([
    'comprar de 2 a 3 yogures',
    'estudiar de 2 a 3 horas',
    'regalo para niños de 5 a 7 años',
    'estudiar durante 2 horas',
  ])('«%s» no es un horario', (frase) => {
    const { texto, hora, duracion } = entenderFrase(frase, SABADO);
    expect([texto.toLowerCase(), hora, duracion]).toEqual([frase, undefined, undefined]);
  });

  it('si ya ha empezado pero no ha terminado, sigue siendo hoy', () => {
    expect(entenderFrase('clase de 11:00 a 13:00', SABADO)).toMatchObject({ dia: SABADO.dia });
    expect(entenderFrase('clase de 10:00 a 11:00', SABADO)).toMatchObject({ dia: '2027-01-03' });
  });
});

it('de 9 a 9 son doce horas, no ninguna', () => {
  expect(entenderFrase('taller mañana de 9 a 9', SABADO)).toMatchObject({
    texto: 'Taller',
    hora: '09:00',
    duracion: 720,
  });
});

it('las letras que al separarse ocupan más no descolocan el texto', () => {
  expect(entender('llamar a 지은 mañana a las 17:00')).toEqual([
    'Llamar a 지은',
    '2027-01-03',
    '17:00',
    undefined,
  ]);
});
