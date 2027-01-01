const EN_OSCURO = `
@media (prefers-color-scheme: dark) {
  .fondo { background-color: #1c1d33 !important; }
  .tarjeta { background-color: #2a2f4a !important; color: #f6efe6 !important; }
  .suave { color: #cdc6dc !important; }
  .recuadro { background-color: #3f3d66 !important; }
  .alerta { background-color: #55423a !important; }
  .pie { border-color: #4d4d70 !important; }
  .enlace { color: #b9a6f7 !important; }
  .boton { background-color: #b9a6f7 !important; }
  .letra-del-boton { color: #1c1d33 !important; }
}`;

export function envolverEnPagina(titulo: string, filas: string): string {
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
<table role="presentation" class="fondo" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6efe6" style="background-color:#f6efe6">
<tr>
<td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr>
<td class="tarjeta" bgcolor="#fffdf9" style="padding:24px;border-radius:24px;background-color:#fffdf9;color:#3b3129">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${filas}
</table>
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
