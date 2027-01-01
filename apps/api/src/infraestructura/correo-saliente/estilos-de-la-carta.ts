const LETRA =
  "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const CAJA = `padding:16px;border-radius:16px;font-size:16px;line-height:24px;${LETRA}`;

export const ESTILOS = {
  fila: `padding:0 0 16px;${LETRA}`,
  membrete: 'margin:0;font-size:14px;line-height:20px;color:#6b5d51',
  dibujo: 'display:block;border:0',
  titulo: 'margin:0;font-size:24px;line-height:32px;font-weight:bold',
  frase: 'margin:0 auto;max-width:400px;font-size:16px;line-height:24px',
  boton: 'border-radius:16px;background-color:#5b41b8;mso-padding-alt:16px 32px',
  letraDelBoton: `display:inline-block;padding:16px 32px;font-size:16px;line-height:24px;font-weight:bold;color:#fffdf9;text-decoration:none;${LETRA}`,
  nota: 'margin:8px 0 0;font-size:14px;line-height:20px;color:#6b5d51',
  recuadro: `background-color:#f1edfa;${CAJA}`,
  alerta: `background-color:#fbe9d5;${CAJA}`,
  firma: `padding:8px 0 24px;${LETRA}`,
  despedida: 'margin:0 0 16px;font-size:16px;line-height:24px',
  retrato: 'display:block;border:0',
  hueco: 'font-size:0;line-height:0',
  datosDeLaFirma: `font-size:16px;line-height:24px;${LETRA}`,
  suave: 'font-size:14px;color:#6b5d51',
  pie: `padding:16px 0 0;border-top:1px solid #d3c8dc;font-size:14px;line-height:20px;color:#6b5d51;${LETRA}`,
  lineaDelPie: 'margin:0 0 8px',
  enlace: 'color:#5b41b8;word-break:break-all',
} as const;
