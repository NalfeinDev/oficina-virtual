import { Inject, Injectable } from '@nestjs/common';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { createTransport } from 'nodemailer';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { type Carta, CorreoSaliente } from './correo-saliente.js';

const MS_DE_ESPERA = 10_000;

@Injectable()
export class CorreoPorSmtp extends CorreoSaliente {
  readonly #transporte;

  constructor(@Inject(ENTORNO) { CORREO_SALIENTE, CORREO_REMITENTE }: Entorno) {
    super();
    const { servidor, puerto, conTls, exigirStartTls, credenciales } = CORREO_SALIENTE;
    this.#transporte = createTransport(
      {
        host: servidor,
        port: puerto,
        secure: conTls,
        requireTLS: exigirStartTls,
        auth: credenciales,
        connectionTimeout: MS_DE_ESPERA,
        greetingTimeout: MS_DE_ESPERA,
        socketTimeout: MS_DE_ESPERA,
        dnsTimeout: MS_DE_ESPERA,
        disableFileAccess: true,
        disableUrlAccess: true,
      },
      { from: { name: NOMBRE_APLICACION, address: CORREO_REMITENTE } },
    );
  }

  async enviar({ para, asunto, texto, html }: Carta): Promise<void> {
    await this.#transporte.sendMail({
      to: { name: '', address: para },
      subject: asunto,
      text: texto,
      html,
    });
  }
}
