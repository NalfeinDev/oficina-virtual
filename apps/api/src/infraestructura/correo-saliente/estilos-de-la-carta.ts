const LETRA =
  "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const CAJA = `padding:14px 18px;border-radius:14px;font-size:15px;line-height:22px;${LETRA}`;

export const ESTILOS = {
  fila: `padding:0 0 18px;${LETRA}`,
  membrete: 'margin:0;font-size:13px;line-height:18px;color:#6b5d51',
  dibujo: 'display:block;border:0',
  titulo: 'margin:0;font-size:22px;line-height:28px;font-weight:bold',
  frase: 'margin:0 auto;max-width:400px;font-size:16px;line-height:24px',
  boton: 'border-radius:16px;background-color:#5b41b8;mso-padding-alt:14px 30px',
  letraDelBoton: `display:inline-block;padding:14px 30px;font-size:15px;line-height:20px;font-weight:bold;color:#fffdf9;text-decoration:none;${LETRA}`,
  nota: 'margin:8px 0 0;font-size:13px;line-height:18px;color:#6b5d51',
  recuadro: `background-color:#f1edfa;${CAJA}`,
  alerta: `background-color:#fbe9d5;${CAJA}`,
  firma: `padding:6px 0 22px;${LETRA}`,
  despedida: 'margin:0 0 12px;font-size:15px;line-height:22px',
  retrato: 'display:block;border:0',
  hueco: 'font-size:0;line-height:0',
  datosDeLaFirma: `font-size:15px;line-height:20px;${LETRA}`,
  suave: 'font-size:13px;color:#6b5d51',
  pie: `padding:16px 0 0;border-top:1px solid #d3c8dc;font-size:13px;line-height:18px;color:#6b5d51;${LETRA}`,
  lineaDelPie: 'margin:0 0 10px',
  enlace: 'color:#5b41b8;word-break:break-all',
} as const;
