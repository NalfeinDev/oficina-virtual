export const ESCENAS = {
  'kiro-papeles': 'Kiro tropieza y se le vuelan los papeles de la bandeja y el café.',
  'kiro-puerta': 'Kiro abre una puerta y levanta una llave dorada entre confeti.',
  'milo-perdido': 'Milo, liado con un mapa y una correa, junto a un poste con flechas y huellas.',
  'hugo-conexion': 'Hugo, enredado en cables, con un enchufe suelto en cada mano.',
  'nora-cuadro':
    'Nora, sentada entre botes de pintura, ante un cuadro de la oficina a medio pintar.',
  'emma-espera': 'Emma espera sentada en una manta, junto a un gran reloj de arena.',
  'vera-candado': 'Vera, con un manojo de llaves, ante una puerta cerrada con cadenas y candado.',
  'ignacio-mantenimiento':
    'Ignacio, con casco y cinturón de herramientas, levanta el pulgar sentado en un gran ordenador.',
  'ignacio-caido':
    'Ignacio, agotado en el suelo con un café, ante un gran ordenador que echa humo, entre cables sueltos y una llave inglesa.',
  'kiro-atascada': 'Kiro empuja con todas sus fuerzas una puerta atascada por montones de papeles.',
  'nora-charco': 'Nora se asusta al ver que la pintura de su cuadro chorrea hasta el suelo.',
  'vera-dormida':
    'Vera, medio dormida en su silla, con una llave en la mano y un despertador al lado.',
  'clara-caducada': 'Clara se tapa la nariz y sujeta de lejos un sobre viejo con telarañas.',
  'clara-rota': 'Clara, de rodillas, busca bajo la alfombra el trozo que le falta a una carta.',
  'clara-avion': 'Clara, feliz, lanza un avión de papel mientras vuelan sobres a su alrededor.',
  'vera-llave':
    'Vera guiña un ojo y levanta una llave dorada, apoyada en un gran candado, junto a un cubo con llaves viejas.',
} as const;

export type NombreDeEscena = keyof typeof ESCENAS;

export const ESCENAS_DE_RESERVA: readonly NombreDeEscena[] = [
  'hugo-conexion',
  'kiro-papeles',
  'ignacio-caido',
];
