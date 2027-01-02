export function aplicarTema(): void {
  const elegido = localStorage.getItem('tema');
  const loPideElDispositivo =
    elegido === 'dispositivo' && matchMedia('(prefers-color-scheme: dark)').matches;
  const tema = elegido === 'oscuro' || loPideElDispositivo ? 'oscuro' : 'claro';
  const colorDelNavegador = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  document.documentElement.dataset['tema'] = tema;
  colorDelNavegador?.setAttribute('content', colorDelNavegador.dataset[tema] ?? '');
}
