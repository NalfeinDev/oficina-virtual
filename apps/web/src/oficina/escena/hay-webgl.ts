export function hayWebGL(): boolean {
  const contexto = document.createElement('canvas').getContext('webgl2');
  contexto?.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(contexto);
}
