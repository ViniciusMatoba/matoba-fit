// Versão publicada no momento (direto da internet, sem cache).
export async function versaoPublicada() {
  const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).version;
}

// Baixa a versão nova (se ainda não baixou) e só então recarrega.
export async function aplicarAtualizacao() {
  try {
    const registro = await navigator.serviceWorker?.getRegistration();
    await registro?.update();
    const novo = registro?.installing || registro?.waiting;
    if (novo) {
      await new Promise((pronto) => {
        novo.addEventListener('statechange', () => novo.state === 'activated' && pronto());
        setTimeout(pronto, 8000);
      });
    }
  } finally {
    window.location.reload();
  }
}
