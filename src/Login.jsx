import { useState } from 'react';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth } from './firebase';
import Marca from './Marca.jsx';
import Versao from './Versao.jsx';

const MENSAGENS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/popup-closed-by-user': '',
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const tentar = async (acao) => {
    setErro('');
    try {
      await acao();
    } catch (e) {
      setErro(MENSAGENS[e.code] ?? 'Não foi possível entrar. Tente de novo.');
    }
  };

  const comGoogle = () => tentar(async () => {
    const provedor = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provedor);
    } catch (e) {
      if (e.code !== 'auth/popup-blocked') throw e;
      await signInWithRedirect(auth, provedor);
    }
  });

  return (
    <>
      <main className="entrada">
        <Marca grande />
        <form className="card" onSubmit={(e) => { e.preventDefault(); tentar(() => signInWithEmailAndPassword(auth, email, senha)); }}>
          <p className="fraco">Entre com a mesma conta do Matoba Finanças.</p>
          <label>E-mail<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Senha<input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
          {erro && <p className="aviso" role="alert">{erro}</p>}
          <button className="principal">Entrar</button>
          <button type="button" className="secundario" onClick={comGoogle}>Entrar com Google</button>
        </form>
        <div className="centro"><Versao /></div>
      </main>
    </>
  );
}
