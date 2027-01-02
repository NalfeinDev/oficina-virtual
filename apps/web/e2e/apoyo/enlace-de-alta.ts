import { spawn } from 'node:child_process';
import { once } from 'node:events';

import { CARPETA_API, COMPILADA, leerEntornoDeLaApi } from './api.js';
import { CORREO, NOMBRE } from './datos-inventados.js';

const COMO_EN_UNA_TERMINAL = 'data:text/javascript,process.stdout.isTTY=true';
const ENLACE = /https:\/\/\S+\/alta#\S+/;

const RESPUESTAS = [
  { pregunta: 'Correo: ', respuesta: CORREO },
  { pregunta: 'Nombre: ', respuesta: NOMBRE },
  { pregunta: 'por correo? (sí/no) ', respuesta: 'no' },
  { pregunta: '(sí/no) ', respuesta: 'sí' },
  { pregunta: 'desaparecerá de la pantalla. ', respuesta: '' },
];

export async function pedirEnlaceDeAlta(): Promise<string> {
  const comando = spawn(
    process.execPath,
    ['--import', COMO_EN_UNA_TERMINAL, `${COMPILADA}/comandos/alta/main.js`],
    {
      cwd: CARPETA_API,
      env: { ...process.env, ...leerEntornoDeLaApi() },
      stdio: ['pipe', 'pipe', 'inherit'],
    },
  );
  let pantalla = '';
  let porResponder = RESPUESTAS;
  comando.stdout.setEncoding('utf8').on('data', (texto: string) => {
    pantalla += texto;
    const siguiente = porResponder.find(({ pregunta }) => texto.includes(pregunta));
    if (!siguiente) return;
    porResponder = porResponder.filter((respuesta) => respuesta !== siguiente);
    comando.stdin.write(`${siguiente.respuesta}\n`);
  });
  await once(comando, 'close');

  const enlace = ENLACE.exec(pantalla)?.[0];
  if (!enlace) throw new Error('El comando de alta no ha dado ningún enlace.');
  return enlace;
}
