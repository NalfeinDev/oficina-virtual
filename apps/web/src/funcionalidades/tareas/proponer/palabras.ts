import type { Departamento } from '@oficina/contratos/departamentos/departamento';

type DepartamentoConPalabras = Exclude<Departamento, 'coordinacion'>;

export const PALABRAS_DE_CADA_DEPARTAMENTO = {
  salud: [
    ['médico', 'médica', 'doctor', 'doctora', 'dentista', 'ortodoncia', 'empaste', 'muela'],
    ['ginecóloga', 'ginecólogo', 'matrona', 'citología', 'mamografía', 'ecografía', 'regla'],
    ['fisio', 'fisioterapeuta', 'osteópata', 'podólogo', 'dermatóloga', 'dermatólogo'],
    ['psicóloga', 'psicólogo', 'psiquiatra', 'terapia', 'oculista', 'oftalmólogo', 'óptica'],
    ['lentillas', 'gafas', 'analítica', 'análisis', 'radiografía', 'resonancia', 'vacuna'],
    ['vacunarme', 'hospital', 'ambulatorio', 'centro de salud', 'urgencias', 'enfermera'],
    ['farmacia', 'receta médica', 'recetas del médico', 'medicina', 'medicación', 'medicamento'],
    ['pastilla', 'antibiótico', 'ibuprofeno', 'paracetamol', 'vitaminas', 'crema solar'],
    ['gimnasio', 'gym', 'yoga', 'pilates', 'correr', 'nadar', 'piscina', 'entrenar', 'entreno'],
    ['meditar', 'meditación', 'dormir', 'descansar', 'beber agua', 'caminar', 'estiramientos'],
    ['dolor', 'duele', 'fiebre', 'alergia', 'nutricionista', 'dieta', 'revisión médica'],
  ],
  gastos: [
    ['pagar', 'pago', 'factura', 'recibo', 'banco', 'cajero', 'transferencia', 'bizum'],
    ['tarjeta de crédito', 'tarjeta del banco', 'hipoteca', 'alquiler', 'préstamo', 'nómina'],
    ['ahorro', 'ahorrar', 'hucha', 'presupuesto', 'gasto', 'dinero', 'euros', 'cobrar', 'deuda'],
    ['impuesto', 'hacienda', 'declaración de la renta', 'la renta', 'iva', 'seguro del coche'],
    ['seguro de casa', 'suscripción', 'netflix', 'spotify', 'reembolso', 'devolución del dinero'],
    ['factura de la luz', 'recibo del gas', 'matrícula de la uoc', 'pagar la matrícula', 'multa'],
  ],
  estudios: [
    ['uoc', 'pec', 'estudiar', 'estudio', 'examen', 'entrega', 'entregar el trabajo', 'apuntes'],
    ['asignatura', 'profesor', 'profesora', 'profe', 'tutora', 'tutoría', 'universidad', 'máster'],
    ['tfg', 'tfm', 'bibliografía', 'redacción', 'ensayo de clase', 'práctica de clase', 'clase'],
    ['repasar', 'temario', 'tema', 'campus', 'foro de la asignatura', 'inglés', 'biblioteca'],
    ['borrador del trabajo', 'trabajo de la uni', 'uni', 'semestre', 'aula', 'matrícula', 'curso'],
  ],
  correo: [
    ['correo', 'email', 'mail', 'e-mail', 'gmail', 'bandeja de entrada', 'newsletter', 'boletín'],
    [
      'contestar el correo',
      'responder al correo',
      'adjunto',
      'spam',
      'limpiar el spam',
      'darme de baja del boletín',
    ],
  ],
  gestiones: [
    ['whatsapp', 'wasap', 'mensaje', 'audio', 'grupo de amigas', 'llamar por teléfono', 'teléfono'],
    ['dni', 'pasaporte', 'ayuntamiento', 'padrón', 'empadronamiento', 'certificado', 'trámite'],
    ['gestión', 'gestoría', 'papeleo', 'formulario', 'solicitud', 'notaría', 'notario', 'itv'],
    ['carnet de conducir', 'certificado digital', 'correos', 'seguridad social', 'sepe'],
    ['devolver el paquete', 'reclamación', 'reclamar', 'cita previa', 'firma', 'contrato'],
  ],
  hogar: [
    ['casa', 'cocina', 'cocinar', 'baño', 'salón', 'habitación', 'limpiar', 'limpieza', 'fregar'],
    ['barrer', 'aspirar', 'aspiradora', 'polvo', 'lavadora', 'lavavajillas', 'colada', 'tender'],
    ['ropa', 'planchar', 'sábanas', 'toallas', 'basura', 'reciclaje', 'reciclar', 'plantas'],
    ['regar', 'supermercado', 'súper', 'la compra', 'lista de la compra', 'mercadona', 'pan'],
    ['leche', 'huevos', 'fruta', 'verdura', 'yogures', 'arroz', 'aceite', 'detergente', 'papel'],
    ['caldera', 'fontanero', 'electricista', 'bombilla', 'grifo', 'nevera', 'horno', 'mueble'],
    ['llaves', 'vecina', 'vecino', 'comunidad de vecinos', 'agenda', 'armario', 'paquete'],
    ['cena', 'comida', 'tupper', 'cumpleaños', 'regalo', 'coche', 'taller', 'mudanza'],
  ],
  creativos: [
    ['dibujar', 'dibujo', 'pintar', 'pintura', 'acuarela', 'boceto', 'ilustración', 'lienzo'],
    ['cerámica', 'bordar', 'bordado', 'ganchillo', 'tejer', 'lana', 'coser', 'costura', 'tela'],
    ['foto', 'fotografía', 'cámara', 'vídeo', 'editar el vídeo', 'canción', 'guitarra', 'piano'],
    ['escribir', 'relato', 'cuento', 'novela', 'poema', 'blog', 'diseño', 'diseñar', 'idea'],
    ['proyecto', 'manualidades', 'álbum', 'podcast', 'libreta', 'pinceles', 'scrapbook'],
  ],
  mascota: [
    ['pluto', 'perro', 'perrito', 'veterinario', 'veterinaria', 'pienso', 'correa', 'collar'],
    ['vacuna de pluto', 'vacunar a pluto', 'pastilla de pluto', 'medicina de pluto', 'arnés'],
    ['antiparasitario', 'peluquería canina', 'chuches del perro', 'parque', 'paseo', 'pasear'],
    [
      'comida de pluto',
      'seguro de pluto',
      'médico de pluto',
      'medicación de pluto',
      'baño a pluto',
    ],
    ['cine', 'concierto', 'entradas', 'teatro', 'museo', 'excursión', 'viaje', 'vuelo', 'hotel'],
    ['escapada', 'maleta', 'playa', 'montaña', 'plan', 'vacaciones', 'restaurante', 'reserva'],
    ['tren', 'billete', 'correr con pluto', 'caminar con pluto', 'fiesta', 'copas', 'festival'],
  ],
} as const satisfies Record<DepartamentoConPalabras, readonly (readonly string[])[]>;

export const PALABRAS_SIN_PISTA = [
  ['a', 'al', 'algo', 'ante', 'con', 'de', 'del', 'desde', 'donde', 'e', 'el', 'en', 'es'],
  ['esta', 'este', 'hasta', 'la', 'las', 'le', 'lo', 'los', 'me', 'mi', 'mis', 'no', 'o', 'para'],
  ['por', 'que', 'se', 'si', 'sin', 'sobre', 'su', 'sus', 'un', 'una', 'unas', 'unos', 'y', 'ya'],
].flat();

export const VERBOS_DE_CUALQUIERA = [
  ['acabar', 'acordarme', 'apuntar', 'avisar', 'buscar', 'cambiar', 'comprar', 'contestar'],
  ['dar', 'decir', 'dejar', 'empezar', 'enviar', 'escribirle', 'hablar', 'hacer', 'ir', 'leer'],
  ['llamar', 'llevar', 'mandar', 'mirar', 'ordenar', 'organizar', 'pasar', 'pedir', 'pensar'],
  ['poner', 'preguntar', 'preparar', 'quedar', 'recoger', 'renovar', 'responder', 'revisar'],
  ['sacar', 'terminar', 'tener', 'traer', 'ver', 'volver', 'cita'],
].flat();

export const NO_SON_ERRATAS = [
  ['corrida', 'cuenta', 'cuesta', 'escuela', 'gestos', 'marcar', 'mensual', 'pasado', 'pescar'],
  ['plantar', 'planos', 'plazas', 'plazo', 'pegar', 'tarjeta', 'tenedor', 'carretera'],
].flat();
