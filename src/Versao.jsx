import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { APP_VERSION, APP_VERSION_DATE, CHANGELOG } from './version';

// Versão publicada no momento (direto da internet, sem cache).
async function versaoPublicada() {
  const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).version;
}

const SITUACAO = {
  vendo: 'Verificando...',
  atual: 'Você está usando a versão mais recente.',
  erro: 'Não deu para verificar agora. Confira a conexão.',
};

function Detalhes({ publicada, verificar, atualizar, onFechar }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    return () => janela.close();
  }, []);
  useEffect(() => { verificar(); }, []);
  const antiga = publicada.versao && publicada.versao !== APP_VERSION;

  return (
    <dialog ref={ref} className="popup" onCancel={(e) => { e.preventDefault(); onFechar(); }}>
      <div className="versao-corpo">
        <div>
          <h2>Versão {APP_VERSION}</h2>
          <p className="fraco">{APP_VERSION_DATE}</p>
        </div>
        <p className="aviso" role="status">{antiga ? `Há uma versão mais nova: ${publicada.versao}.` : SITUACAO[publicada.estado]}</p>
        {antiga
          ? <button className="principal" onClick={atualizar}>Atualizar agora</button>
          : <button className="suave" onClick={verificar}><RefreshCw size={15} /> Verificar de novo</button>}
        <div className="historico">
          {CHANGELOG.map((c) => (
            <div key={c.version}>
              <strong>{c.version}</strong> <span className="fraco">{c.date}</span>
              <ul>{c.changes.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          ))}
        </div>
        <button className="secundario" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  );
}

export default function Versao() {
  const [aberto, setAberto] = useState(false);
  const [publicada, setPublicada] = useState({ estado: 'vendo' });
  const registro = useRef(null);
  const { needRefresh: [temNova], updateServiceWorker } = useRegisterSW({
    onRegisteredSW: (_url, r) => { registro.current = r; },
  });

  const verificar = async () => {
    setPublicada({ estado: 'vendo' });
    try {
      const versao = await versaoPublicada();
      setPublicada({ estado: 'atual', versao });
      if (versao !== APP_VERSION) await registro.current?.update();
    } catch {
      setPublicada({ estado: 'erro' });
    }
  };

  // Confere ao abrir, ao voltar para o app e a cada 30 minutos.
  useEffect(() => {
    const conferir = () => { if (document.visibilityState === 'visible') registro.current?.update().catch(() => {}); };
    document.addEventListener('visibilitychange', conferir);
    const relogio = setInterval(conferir, 30 * 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', conferir); clearInterval(relogio); };
  }, []);

  // Se a nova versão já foi baixada, ativa; senão, recarrega para buscá-la.
  const atualizar = () => (temNova ? updateServiceWorker(true) : window.location.reload());

  return (
    <>
      <button className="versao" onClick={() => setAberto(true)}>Versão {APP_VERSION}</button>
      {temNova && createPortal(
        <div className="atualizar" role="status">
          <span>Versão nova disponível. Salve o treino antes de atualizar.</span>
          <button onClick={atualizar}>Atualizar</button>
        </div>,
        document.body,
      )}
      {aberto && <Detalhes publicada={publicada} verificar={verificar} atualizar={atualizar} onFechar={() => setAberto(false)} />}
    </>
  );
}
