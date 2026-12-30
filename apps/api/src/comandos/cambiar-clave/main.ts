import { cambiarClave } from './cambiar-clave.js';

const { mensaje, haIdoBien } = await cambiarClave(process.env);
process.stdout.write(`${mensaje}\n`);
if (!haIdoBien) process.exitCode = 1;
