import { useState } from 'react';
import {
  GoogleAuthProvider, browserLocalPersistence, browserSessionPersistence, setPersistence,
  signInWithEmailAndPassword, signInWithPopup, signInWithRedirect,
} from 'firebase/auth';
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

// Só o e-mail fica guardado pelo app. A senha vai para o gerenciador de senhas do celular.
const CHAVE_EMAIL = 'matoba-fit:email';
const emailGuardado = () => {
  try { return localStorage.getItem(CHAVE_EMAIL) || ''; } catch { return ''; }
};

export default function Login() {
  const [email, setEmail] = useState(emailGuardado);
  const [lembrar, setLembrar] = useState(true);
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

  // Marcado: continua conectado. Desmarcado: sai ao fechar o app.
  const persistencia = () => setPersistence(auth, lembrar ? browserLocalPersistence : browserSessionPersistence);

  const guardarEmail = (valor) => {
    try {
      if (lembrar) localStorage.setItem(CHAVE_EMAIL, valor);
      else localStorage.removeItem(CHAVE_EMAIL);
    } catch { /* armazenamento indisponível */ }
  };

  const comSenha = (evento) => {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    tentar(async () => {
      // Lido antes de entrar: depois do login a tela some.
      const credencial = lembrar && window.PasswordCredential ? new window.PasswordCredential(formulario) : null;
      await persistencia();
      await signInWithEmailAndPassword(auth, email, senha);
      guardarEmail(email);
      // Pede ao navegador para oferecer "salvar senha" (Android/Chrome).
      if (credencial) navigator.credentials.store(credencial).catch(() => {});
    });
  };

  const comGoogle = () => tentar(async () => {
    persistencia(); // sem await, para o navegador não bloquear a janela do Google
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
        <form className="card" onSubmit={comSenha}>
          <p className="fraco">Entre com a mesma conta do Matoba Finanças.</p>
          <label>E-mail<input type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Senha<input type="password" name="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
          <label className="marcar">
            <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
            Lembrar meu login neste aparelho
          </label>
          {erro && <p className="aviso" role="alert">{erro}</p>}
          <button className="principal">Entrar</button>
          <button type="button" className="secundario" onClick={comGoogle}>Entrar com Google</button>
        </form>
        <div className="centro"><Versao /></div>
      </main>
    </>
  );
}
