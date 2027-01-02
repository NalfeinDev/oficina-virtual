import { Inject, Injectable } from '@nestjs/common';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { createTransport } from 'nodemailer';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { type Carta, CorreoSaliente } from './correo-saliente.js';
import { adjuntarImagen } from './imagenes.js';

const MS_DE_ESPERA = 10_000;

@Injectable()
export class CorreoPorSmtp extends CorreoSaliente {
  readonly #transporte;
  readonly #remitente: string;

  constructor(@Inject(ENTORNO) { CORREO_SALIENTE, CORREO_REMITENTE }: Entorno) {
    super();
    const { servidor, puerto, conTls, exigirStartTls, credenciales } = CORREO_SALIENTE;
    this.#remitente = CORREO_REMITENTE;
    this.#transporte = createTransport({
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
    });
  }

  async enviar({ para, deParteDe, asunto, texto, html, imagenes }: Carta): Promise<void> {
    await this.#transporte.sendMail({
      from: { name: `${deParteDe} · ${NOMBRE_APLICACION}`, address: this.#remitente },
      to: { name: '', address: para },
      subject: asunto,
      text: texto,
      html,
      attachments: imagenes.map(adjuntarImagen),
    });
  }
}
