import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RefreshCw } from 'lucide-react';
import { APP_VERSION, APP_VERSION_DATE, CHANGELOG } from './version';
import { versaoPublicada, aplicarAtualizacao, atualizarSozinho } from './atualizacao';

const SITUACAO = {
  vendo: 'Verificando...',
  atual: 'Você está usando a versão mais recente.',
  erro: 'Não deu para verificar agora. Confira a conexão.',
};

function Detalhes({ publicada, verificar, onFechar }) {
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
          ? <button className="principal" onClick={aplicarAtualizacao}>Atualizar agora</button>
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
  const temNova = publicada.versao && publicada.versao !== APP_VERSION;

  const verificar = async () => {
    setPublicada((p) => ({ ...p, estado: 'vendo' }));
    try {
      setPublicada({ estado: 'atual', versao: await versaoPublicada() });
    } catch {
      setPublicada({ estado: 'erro' });
    }
  };

  // Dá um tempo para o service worker atualizar; se não atualizar, força.
  useEffect(() => {
    if (!temNova) return undefined;
    const espera = setTimeout(() => atualizarSozinho(publicada.versao), 8000);
    return () => clearTimeout(espera);
  }, [temNova, publicada.versao]);

  // Confere ao abrir, ao voltar para o app e a cada minuto.
  useEffect(() => {
    const conferir = () => { if (document.visibilityState === 'visible') verificar(); };
    conferir();
    document.addEventListener('visibilitychange', conferir);
    const relogio = setInterval(conferir, 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', conferir); clearInterval(relogio); };
  }, []);

  return (
    <>
      <button className="versao" onClick={() => setAberto(true)}>Versão {APP_VERSION}</button>
      {temNova && createPortal(
        <div className="atualizar" role="status">
          <span>Versão {publicada.versao} disponível.</span>
          <button onClick={aplicarAtualizacao}>Atualizar</button>
        </div>,
        document.body,
      )}
      {aberto && <Detalhes publicada={publicada} verificar={verificar} onFechar={() => setAberto(false)} />}
    </>
  );
}
