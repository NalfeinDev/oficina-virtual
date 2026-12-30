interface TrazosDePeinado {
  detras?: string;
  delante: string;
}

const circulo = (x: number, y: number, radio: number) =>
  `M${x - radio} ${y}a${radio} ${radio} 0 1 0 ${2 * radio} 0a${radio} ${radio} 0 1 0 ${-2 * radio} 0z`;

export const PEINADOS = {
  corto: {
    delante: 'M34 48v-6a24 24 0 0 1 24-24h16a24 24 0 0 1 24 24v6c-4-3-6-7-8-12H42c-2 5-4 9-8 12z',
  },
  melena: {
    detras: 'M29 88V46a32 32 0 0 1 32-32h10a32 32 0 0 1 32 32v42a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6z',
    delante:
      'M34 52v-8a26 26 0 0 1 26-26h12a26 26 0 0 1 26 26v8c-14-2-26-8-32-18-6 10-18 16-32 18z',
  },
  melenaCorta: {
    detras: 'M29 66V46a31 31 0 0 1 31-31h12a31 31 0 0 1 31 31v20a8 8 0 0 1-8 8H37a8 8 0 0 1-8-8z',
    delante: 'M34 46v-3a25 25 0 0 1 25-25h14a25 25 0 0 1 25 25v3q-32 5-64 0z',
  },
  rizado: {
    detras: [
      circulo(37, 38, 12),
      circulo(48, 24, 13),
      circulo(66, 18, 14),
      circulo(84, 24, 13),
      circulo(95, 38, 12),
      circulo(34, 54, 9),
      circulo(98, 54, 9),
    ].join(''),
    delante: [
      circulo(45, 35, 9),
      circulo(59, 32, 10),
      circulo(74, 32, 10),
      circulo(87, 35, 9),
    ].join(''),
  },
  dePunta: {
    delante: 'M34 48l1-19 9 3 3-16 11 8 8-14 8 14 11-8 3 16 9-3 1 19q-6-4-9-10-23-6-46 0-3 6-9 10z',
  },
  conMonio: {
    detras: circulo(66, 13, 12),
    delante: 'M34 48v-4a26 26 0 0 1 26-26h12a26 26 0 0 1 26 26v4q-8-14-32-14t-32 14z',
  },
  ondulado: {
    delante:
      'M34 50c-4-20 8-34 30-34 24 0 38 12 34 36-6-2-10-8-11-14-8 5-14 2-20-1-8 5-14 3-21 0-3 6-6 10-12 13z',
  },
  conColeta: {
    detras: 'M40 26C18 20 12 44 18 66c2 8 11 6 11-2 0-10 3-16 11-20z',
    delante:
      'M34 50v-6a26 26 0 0 1 26-26h12a26 26 0 0 1 26 26v4C76 48 60 42 54 33c-4 9-12 15-20 17z',
  },
  conFlequillo: {
    delante: 'M34 50v-6a26 26 0 0 1 26-26h12a26 26 0 0 1 26 26v6c-12 0-20-4-26-11-8 7-20 11-38 11z',
  },
} as const satisfies Record<string, TrazosDePeinado>;

export type Peinado = keyof typeof PEINADOS;
