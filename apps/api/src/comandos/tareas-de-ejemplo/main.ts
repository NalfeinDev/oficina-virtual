import { ponerTareasDeEjemplo } from './poner-tareas-de-ejemplo.js';

const haIdoBien = await ponerTareasDeEjemplo(process.env, (linea) => {
  process.stdout.write(`${linea}\n`);
});
if (!haIdoBien) process.exitCode = 1;
