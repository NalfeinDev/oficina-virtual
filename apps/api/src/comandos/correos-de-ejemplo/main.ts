import { enviarEjemplos } from './enviar-ejemplos.js';

const haIdoBien = await enviarEjemplos(process.env, (linea) => {
  process.stdout.write(`${linea}\n`);
});
if (!haIdoBien) process.exitCode = 1;
