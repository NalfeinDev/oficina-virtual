import { type Departamento } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import { aprender, proponerDepartamento } from './proponer-departamento';

const FRASES: Record<Departamento, string[]> = {
  salud: [
    'dentista',
    'pedir cita con el medico',
    'ir a la ginecóloga',
    'recoger los análisis',
    'farmácia',
    'comprar ibuprofeno',
    'fisio por lo de la espalda',
    'llamar al centro de salud',
    'renovar la receta médica',
    'clase de yoga',
    'ir al gimnasio',
    'revisar las gafas en la óptica',
    'terapia con Lucía',
    'denstista',
    'tomarme las pastillas',
    'pagar al dentista',
    'correo para la psicóloga',
    'preguntar por whatsapp al fisio',
  ],
  gastos: [
    'pagar el alquiler',
    'mirar la factura de la luz',
    'hacer un bizum a Marta',
    'facturas del mes',
    'revisar el presupuesto',
    'cancelar la suscripción de Netflix',
    'llamar al banco',
    'hacer la declaración de la renta',
    'pagar la matrícula',
    'transferensia a mamá',
    'correo del banco',
    'pagar la comida de Pluto',
    'renovar el seguro del coche',
    'meter dinero en la hucha',
  ],
  estudios: [
    'entregar la PEC 2',
    'estudiar para el examen',
    'pasar los apuntes a limpio',
    'preguntar a la profesora',
    'repasar el tema 4',
    'buscar bibliografía',
    'escoger asignaturas',
    'leer el foro de la asignatura',
    'estudiar inglés',
    'terminar el borrador del trabajo',
    'devolver los libros a la biblioteca',
    'examenes de enero',
    'bibliografia del tfg',
  ],
  correo: [
    'contestar el correo de Ana',
    'vaciar la bandeja de entrada',
    'enviar un email a Jorge',
    'limpiar el spam',
    'responder los correos',
    'buscar el adjunto de Sara',
    'darme de baja del boletín',
    'mirar el gmail',
  ],
  gestiones: [
    'renovar el DNI',
    'mandar un wasap a Marta',
    'pedir el certificado digital',
    'pasar la ITV',
    'ir al ayuntamiento',
    'contestar los mensajes',
    'pedir cita previa',
    'rellenar el formulario',
    'escuchar el audio de Julia',
    'hacer papeleos',
    'pasaporte',
    'firmar el contrato',
    'pasaprote nuevo',
  ],
  hogar: [
    'poner la lavadora',
    'comprar pan y leche',
    'hacer la compra',
    'regar las plantas',
    'bajar la basura',
    'llamar al fontanero',
    'cambiar las sábanas',
    'limpiar la cocina',
    'aspiradra',
    'comprar huevos',
    'cambiar la bombilla del salón',
    'regalo de Inés',
    'tender la ropa',
    'revisión de la caldera',
    'recoger el paquete',
  ],
  creativos: [
    'terminar la acuarela',
    'comprar lana',
    'editar el vídeo',
    'bocetos para la postal',
    'imprimir las fotos',
    'practicar guitarra',
    'escribir el cuento',
    'apuntar ideas',
    'ceramica con Irene',
    'coser el botón',
    'seguir con el bordado',
  ],
  mascota: [
    'sacar a Pluto',
    'vacuna de Pluto',
    'llevar a Pluto al veterinario',
    'comprar pienso',
    'paseo por el parque',
    'comida de Pluto',
    'pastillas de Pluto',
    'comprar entradas para el concierto',
    'reservar hotel',
    'hacer la maleta',
    'cine con Marta',
    'billetes de tren',
    'veterniario',
  ],
  coordinacion: [
    'llamar a mamá',
    'quedar con Marta',
    'pensar en lo del verano',
    'comprar una cosa',
    'mirar lo de Ana',
    'cita',
    'cuento con ello para la casa',
    'pegar el cartel',
    '',
  ],
};

describe.each(Object.entries(FRASES))('a %s', (departamento, frases) => {
  it.each(frases)('«%s»', (frase) => {
    expect(proponerDepartamento(frase, {})).toBe(departamento);
  });
});

it('hay unas cien frases', () => {
  expect(Object.values(FRASES).flat().length).toBeGreaterThanOrEqual(100);
});

describe('aprende de sus cambios', () => {
  it('una palabra que ya conocía pasa al que ella diga', () => {
    const aprendido = aprender('comprar lana', 'hogar', {});

    expect(proponerDepartamento('buscar lanas de colores', aprendido)).toBe('hogar');
    expect(proponerDepartamento('coser el botón', aprendido)).toBe('creativos');
  });

  it('una que no conocía se la aprende, pero no el verbo', () => {
    const aprendido = aprender('quedar con Marta', 'gestiones', {});

    expect(proponerDepartamento('regalo para Marta', aprendido)).toBe('gestiones');
    expect(proponerDepartamento('quedar con Ana', aprendido)).toBe('coordinacion');
  });

  it('si solo hay un verbo, aprende el verbo', () => {
    expect(proponerDepartamento('ordenar', aprender('ordenar', 'hogar', {}))).toBe('hogar');
  });

  it('también deja de ser de Salud si ella lo dice, y respeta lo último', () => {
    const primero = aprender('ir a la piscina', 'mascota', {});
    expect(proponerDepartamento('piscina con Ana', primero)).toBe('mascota');

    const despues = aprender('piscina', 'salud', primero);
    expect(proponerDepartamento('piscina con Ana', despues)).toBe('salud');
  });

  it('lo aprendido no se salta que en la duda gane Salud', () => {
    const aprendido = aprender('quedar con Marta', 'gestiones', {});

    expect(proponerDepartamento('dentista con Marta', aprendido)).toBe('salud');
  });

  it('sin texto no aprende nada', () => {
    expect(aprender('', 'hogar', {})).toEqual({});
  });
});
