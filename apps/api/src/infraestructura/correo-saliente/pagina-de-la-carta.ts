export const ESTILOS = {
  parrafo: 'margin:0 0 20px;font-size:18px;line-height:28px',
  pequenio: 'margin:0 0 20px;font-size:16px;line-height:24px;color:#6b5d51',
  boton:
    'display:inline-block;padding:16px 24px;border-radius:20px;background-color:#5b41b8;color:#fffdf9;font-weight:bold;text-decoration:none',
  enlace: 'color:#5b41b8;word-break:break-all',
} as const;

const EN_OSCURO = `
@media (prefers-color-scheme: dark) {
  .fondo { background-color: #1c1d33 !important; }
  .tarjeta { background-color: #2a2f4a !important; color: #f6efe6 !important; }
  .suave { color: #cdc6dc !important; }
  .enlace { color: #b9a6f7 !important; }
  .boton { background-color: #b9a6f7 !important; color: #1c1d33 !important; }
}`;

export function envolverEnPagina(titulo: string, contenido: string): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${titulo}</title>
<style>${EN_OSCURO}
</style>
</head>
<body class="fondo" style="margin:0;padding:0;background-color:#f6efe6">
<table role="presentation" class="fondo" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6efe6">
<tr>
<td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr>
<td class="tarjeta" style="padding:32px 24px 12px;border-radius:24px;background-color:#fffdf9;color:#3b3129;font-family:Nunito,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;text-align:left">
<h1 style="margin:0 0 20px;font-size:26px;line-height:32px">${titulo}</h1>
${contenido}
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>
`;
}
