import { once } from 'node:events';
import { createServer, type Socket } from 'node:net';

const FIN_DEL_MENSAJE = '\r\n.\r\n';

export async function abrirServidorSmtp() {
  const recibido: string[] = [];
  const servidor = createServer((conexion) => atender(conexion, recibido));
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const direccion = servidor.address();
  if (typeof direccion !== 'object' || !direccion) throw new Error('Sin puerto');
  return { puerto: direccion.port, recibido, cerrar: () => servidor.close() };
}

function atender(conexion: Socket, recibido: string[]): void {
  let mensaje: string | undefined;
  conexion.setEncoding('utf8');
  conexion.write('220 oficina.test\r\n');
  conexion.on('data', (trozo: string) => {
    if (mensaje !== undefined) {
      mensaje += trozo;
      if (!mensaje.endsWith(FIN_DEL_MENSAJE)) return;
      recibido.push(mensaje);
      mensaje = undefined;
      conexion.write('250 guardado\r\n');
      return;
    }
    recibido.push(trozo.trim());
    if (trozo.startsWith('DATA')) mensaje = '';
    conexion.write(responder(trozo));
  });
}

function responder(orden: string): string {
  if (orden.startsWith('DATA')) return '354 adelante\r\n';
  if (orden.startsWith('QUIT')) return '221 hasta luego\r\n';
  if (orden.startsWith('STARTTLS')) return '502 no se puede\r\n';
  return '250 bien\r\n';
}
