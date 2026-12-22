import { useState } from 'react';
import {
  GoogleAuthProvider, browserLocalPersistence, browserSessionPersistence, setPersistence,
  signInWithEmailAndPassword, signInWithPopup, signInWithRedirect, signOut,
} from 'firebase/auth';
import { auth } from './firebase';
import Marca from './Marca.jsx';
import Versao from './Versao.jsx';
import Instalar from './Instalar.jsx';

const MENSAGENS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/popup-closed-by-user': '',
};

// "G" do Google nas cores oficiais (embutido para aparecer mesmo sem internet).
const IconeGoogle = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

// Só o e-mail fica guardado pelo app. A senha vai para o gerenciador de senhas do celular.
const CHAVE_EMAIL = 'matoba-fit:email';
const emailGuardado = () => {
  try { return localStorage.getItem(CHAVE_EMAIL) || ''; } catch { return ''; }
};

// Com "usuario", a pessoa já está conectada: a tela só pede para entrar, como no Finanças.
export default function Login({ usuario, onEntrar }) {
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
        {usuario ? (
          <section className="card ola">
            <h2>Olá novamente!</h2>
            <p className="fraco">Você está conectado como<br /><strong>{usuario.email}</strong></p>
            <button className="principal" onClick={onEntrar}>Entrar no aplicativo</button>
            {/* O login é o mesmo dos outros apps Matoba neste navegador. */}
            <button className="secundario" onClick={() => window.confirm('Sair desta conta? Isso também sai dos outros apps Matoba neste navegador.') && signOut(auth)}>Entrar com outra conta</button>
          </section>
        ) : (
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
          <div className="ou">ou</div>
          <button type="button" className="google" onClick={comGoogle}><IconeGoogle /> Entrar com Google</button>
        </form>
        )}
        <Instalar />
        <div className="centro"><Versao /></div>
      </main>
    </>
  );
}
