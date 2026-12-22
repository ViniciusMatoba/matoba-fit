// Versão publicada no momento (direto da internet, sem cache).
export async function versaoPublicada() {
  const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).version;
}

// Não recarrega no meio de uma digitação, de uma janela aberta ou da edição de um treino salvo.
// O treino em andamento e o tempo ficam guardados no aparelho e voltam depois.
export const ocupado = (doc) =>
  !!doc.querySelector('dialog[open], .cabeca-edicao') || !!doc.activeElement?.matches?.('input, textarea');

let agendado = false;
function recarregar() {
  if (agendado) return;
  agendado = true;
  const tentar = () => {
    if (ocupado(document)) return setTimeout(tentar, 3000);
    const tela = document.createElement('div');
    tela.className = 'atualizando';
    tela.setAttribute('role', 'status');
    tela.innerHTML = '<i></i><strong>Atualizando o aplicativo</strong><span>Instalando a nova versão...</span>';
    document.body.append(tela);
    return setTimeout(() => window.location.reload(), 1200);
  };
  tentar();
}

// Registra o service worker e procura versão nova ao abrir, ao voltar para o app e a cada minuto.
export function iniciarAtualizacaoAutomatica() {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  // Na primeira visita o service worker assume a página sem haver nada a atualizar.
  let controlada = !!sw.controller;
  sw.addEventListener('controllerchange', () => {
    if (controlada) recarregar();
    controlada = true;
  });
  window.addEventListener('load', async () => {
    try {
      const registro = await sw.register('./sw.js');
      const procurar = () => { if (document.visibilityState === 'visible') registro.update().catch(() => {}); };
      procurar();
      document.addEventListener('visibilitychange', procurar);
      setInterval(procurar, 60_000);
    } catch { /* sem service worker: o app segue funcionando pela internet */ }
  });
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
    recarregar();
  }
}

// Reserva para quando o aviso do service worker não chega. Uma vez por versão, para não entrar em ciclo.
export function atualizarSozinho(versao) {
  try {
    if (sessionStorage.getItem('matoba-fit:atualizou') === versao) return;
    sessionStorage.setItem('matoba-fit:atualizou', versao);
  } catch { return; }
  aplicarAtualizacao();
}
