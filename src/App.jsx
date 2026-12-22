import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Dumbbell, History, TrendingUp, LogOut } from 'lucide-react';
import Marca from './Marca.jsx';
import Versao from './Versao.jsx';
import Treino from './Treino.jsx';
import Historico from './Historico.jsx';
import Evolucao from './Evolucao.jsx';
import Login from './Login.jsx';
import { auth, usaNuvem } from './firebase';
import { useDadosLocais, useDadosNuvem } from './useDados';

const ABAS = [['treino', 'Treino', Dumbbell], ['historico', 'Histórico', History], ['evolucao', 'Evolução', TrendingUp]];

function Telas({ api, onSair }) {
  const { dados, erro, carregando } = api;
  const [aba, setAba] = useState('treino');
  const [versao, setVersao] = useState(0);
  const temExemplos = dados.treinos.some((t) => t.exemplo) || dados.pesos.some((p) => p.exemplo);

  const apagarExemplos = () => {
    if (!window.confirm('Apagar os dados de exemplo? O que você registrou continua salvo.')) return;
    api.apagarExemplos();
    setVersao((v) => v + 1);
  };

  return (
    <>
      <header>
        <Marca />
        <div className="acoes">
        {onSair && <button className="icone" aria-label="Sair da conta" title="Sair" onClick={() => window.confirm('Sair da conta? Isso também sai do Matoba Finanças neste navegador.') && onSair()}><LogOut size={19} /></button>}
        </div>
      </header>
      <main>
        {erro && <p className="aviso" role="alert">{erro}</p>}
        {temExemplos && (
          <div className="exemplo">
            <span>Mostrando dados de exemplo</span>
            <button className="link" onClick={apagarExemplos}>Apagar exemplos</button>
          </div>
        )}
        {carregando ? <p className="fraco">Carregando...</p> : (
          <div key={versao}>
            <div hidden={aba !== 'treino'}><Treino dados={dados} onSalvar={api.salvarTreino} onRenomearAcademia={api.renomearAcademia} onExcluirAcademia={api.excluirAcademia} onAcademia={(nome) => api.mudarConfig({ academias: [...new Set([...dados.academias, nome])] })} /></div>
            {aba === 'historico' && <Historico treinos={dados.treinos} onExcluir={api.excluirTreino} />}
            {aba === 'evolucao' && <Evolucao dados={dados} onPeso={api.anotarPeso} onConfig={api.mudarConfig} />}
          </div>
        )}
      </main>
      <nav>
        {ABAS.map(([id, nome, Icone]) => (
          <button key={id} className={aba === id ? 'ativo' : ''} aria-current={aba === id ? 'page' : undefined} onClick={() => { setAba(id); window.scrollTo(0, 0); }}>
            <span><Icone size={20} /></span>{nome}
          </button>
        ))}
        <div className="rodape"><Versao /></div>
      </nav>
    </>
  );
}

const Local = () => <Telas api={useDadosLocais()} />;
const Nuvem = ({ uid }) => <Telas api={useDadosNuvem(uid)} onSair={() => signOut(auth)} />;

function ComLogin() {
  const [usuario, setUsuario] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUsuario), []);
  if (usuario === undefined) return null;
  return usuario ? <Nuvem key={usuario.uid} uid={usuario.uid} /> : <Login />;
}

export default function App() {
  return usaNuvem ? <ComLogin /> : <Local />;
}
