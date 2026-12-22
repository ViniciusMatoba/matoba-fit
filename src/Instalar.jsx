import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

// O Chrome avisa uma única vez que dá para instalar, às vezes antes de a tela existir.
let convite = null;
const ouvintes = new Set();
const avisarTodos = () => ouvintes.forEach((f) => f(convite));
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convite = e; avisarTodos(); });
window.addEventListener('appinstalled', () => { convite = null; avisarTodos(); });

const jaInstalado = () => window.matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;

function passos() {
  if (/iPad|iPhone|iPod/.test(navigator.userAgent)) return ['Abra este endereço no Safari.', 'Toque no botão Compartilhar (quadrado com a seta).', 'Escolha "Adicionar à Tela de Início".'];
  if (/Android/i.test(navigator.userAgent)) return ['Abra este endereço no Chrome.', 'Toque no menu ⋮ no canto superior.', 'Escolha "Instalar app" ou "Adicionar à tela inicial".'];
  return ['No Chrome ou no Edge, clique no ícone de instalar na barra de endereço.', 'Ou abra o menu e escolha "Instalar Matoba Fit".'];
}

function Ajuda({ onFechar }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    return () => janela.close();
  }, []);
  return (
    <dialog ref={ref} className="popup" aria-label="Como instalar" onCancel={(e) => { e.preventDefault(); onFechar(); }}>
      <div className="versao-corpo">
        <h2>Como instalar</h2>
        <ol className="passos">{passos().map((p) => <li key={p}>{p}</li>)}</ol>
        <button className="secundario" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  );
}

// Some quando o app já está aberto como aplicativo instalado.
export default function Instalar() {
  const [pronto, setPronto] = useState(convite);
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => {
    ouvintes.add(setPronto);
    return () => ouvintes.delete(setPronto);
  }, []);
  if (jaInstalado()) return null;

  const instalar = async () => {
    if (!pronto) return setAjuda(true);
    pronto.prompt();
    await pronto.userChoice;
    // O convite só pode ser usado uma vez.
    convite = null;
    avisarTodos();
  };

  return (
    <>
      <button type="button" className="suave largo instalar" onClick={instalar}><Download size={16} /> Instalar o aplicativo</button>
      {ajuda && <Ajuda onFechar={() => setAjuda(false)} />}
    </>
  );
}
