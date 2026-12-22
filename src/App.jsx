import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Dumbbell, History, TrendingUp, LogOut } from 'lucide-react';
import Marca from './Marca.jsx';
import Versao from './Versao.jsx';
import Treino from './Treino.jsx';
import Historico from './Historico.jsx';
import Evolucao from './Evolucao.jsx';
import Login from './Login.jsx';
import Instalar from './Instalar.jsx';
import { auth, usaNuvem } from './firebase';
import { useDadosLocais, useDadosNuvem } from './useDados';
import { useResumo } from './useResumo';

const ABAS = [['treino', 'Treino', Dumbbell], ['historico', 'Histórico', History], ['evolucao', 'Evolução', TrendingUp]];

function Telas({ api, uid, onSair }) {
  const { dados, erro, carregando } = api;
  useResumo(uid, dados, carregando);
  const [aba, setAba] = useState('treino');
  const [versao, setVersao] = useState(0);
  const [editando, setEditando] = useState(null); // treino do histórico em edição
  const temExemplos = dados.treinos.some((t) => t.exemplo) || dados.pesos.some((p) => p.exemplo);

  const apagarExemplos = () => {
    if (!window.confirm('Apagar os dados de exemplo? O que você registrou continua salvo.')) return;
    api.apagarExemplos();
    setVersao((v) => v + 1);
  };

  const paraTreino = {
    dados,
    onSalvar: api.salvarTreino,
    onConfig: api.mudarConfig,
    onRenomearAcademia: api.renomearAcademia,
    onExcluirAcademia: api.excluirAcademia,
    onAcademia: (nome) => api.mudarConfig({ academias: [...new Set([...dados.academias, nome])] }),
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
        <Instalar />
        {erro && <p className="aviso" role="alert">{erro}</p>}
        {temExemplos && (
          <div className="exemplo">
            <span>Mostrando dados de exemplo</span>
            <button className="link" onClick={apagarExemplos}>Apagar exemplos</button>
          </div>
        )}
        {carregando ? <p className="fraco">Carregando...</p> : (
          <div key={versao}>
            <div hidden={aba !== 'treino'}><Treino {...paraTreino} chave={`matoba-fit:rascunho:${uid}`} /></div>
            {editando && <div hidden={aba !== 'historico'}><Treino key={editando.id} {...paraTreino} editar={editando} onFechar={() => { setEditando(null); window.scrollTo(0, 0); }} /></div>}
            {aba === 'historico' && !editando && <Historico treinos={dados.treinos} fichas={dados.fichas} onConfig={api.mudarConfig} onExcluir={api.excluirTreino} onEditar={(t) => { setEditando(t); window.scrollTo(0, 0); }} />}
            {aba === 'evolucao' && <Evolucao dados={dados} onPeso={api.anotarPeso} onMedida={api.anotarMedida} onConfig={api.mudarConfig} />}
          </div>
        )}
        <footer className="centro"><Versao /></footer>
      </main>
      <nav>
        {ABAS.map(([id, nome, Icone]) => (
          <button key={id} className={aba === id ? 'ativo' : ''} aria-current={aba === id ? 'page' : undefined} onClick={() => { setAba(id); window.scrollTo(0, 0); }}>
            <span><Icone size={20} /></span>{nome}
          </button>
        ))}
      </nav>
    </>
  );
}

const Local = () => <Telas api={useDadosLocais()} uid="local" />;
const Nuvem = ({ uid }) => <Telas api={useDadosNuvem(uid)} uid={uid} onSair={() => signOut(auth)} />;

function ComLogin() {
  const [usuario, setUsuario] = useState(undefined);
  // Quem acabou de digitar o login entra direto; quem já estava conectado vê a tela de entrada.
  const [confirmado, setConfirmado] = useState(false);
  const semUsuario = useRef(false);
  useEffect(() => onAuthStateChanged(auth, (u) => {
    if (!u) { semUsuario.current = true; setConfirmado(false); } else if (semUsuario.current) setConfirmado(true);
    setUsuario(u);
  }), []);
  if (usuario === undefined) return null;
  if (!usuario || !confirmado) return <Login usuario={usuario} onEntrar={() => setConfirmado(true)} />;
  return <Nuvem key={usuario.uid} uid={usuario.uid} />;
}

export default function App() {
  return usaNuvem ? <ComLogin /> : <Local />;
}
