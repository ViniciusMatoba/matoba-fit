import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Treino from './Treino.jsx';
import Historico from './Historico.jsx';
import Evolucao from './Evolucao.jsx';
import Login from './Login.jsx';
import { auth, usaNuvem } from './firebase';
import { useDadosLocais, useDadosNuvem } from './useDados';

const ABAS = [['treino', 'Treino'], ['historico', 'Histórico'], ['evolucao', 'Evolução']];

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
        <h1>Matoba <span>Fit</span></h1>
        {onSair && <button className="link" onClick={onSair}>Sair</button>}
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
            <div hidden={aba !== 'treino'}><Treino dados={dados} onSalvar={api.salvarTreino} /></div>
            {aba === 'historico' && <Historico treinos={dados.treinos} onExcluir={api.excluirTreino} />}
            {aba === 'evolucao' && <Evolucao dados={dados} onPeso={api.anotarPeso} onConfig={api.mudarConfig} />}
          </div>
        )}
      </main>
      <nav>
        {ABAS.map(([id, nome]) => (
          <button key={id} className={aba === id ? 'ativo' : ''} onClick={() => { setAba(id); window.scrollTo(0, 0); }}>{nome}</button>
        ))}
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
