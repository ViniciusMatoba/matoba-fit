import { useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';

// Lista de escolha dentro do app (no lugar do menu nativo do celular).
function Folha({ titulo, opcoes, valor, onEscolher, novo, onNovo, onFechar }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    janela.querySelector('[aria-selected="true"]')?.focus();
    return () => janela.close();
  }, []);

  return (
    <dialog ref={ref} className="folha" aria-label={titulo} onCancel={(e) => { e.preventDefault(); onFechar(); }} onClick={(e) => e.target === ref.current && onFechar()}>
      <div className="folha-corpo">
        <h2>{titulo}</h2>
        <div className="opcoes" role="listbox">
          {opcoes.map((o) => (
            <button key={o.valor} role="option" aria-selected={o.valor === valor} onClick={() => { onEscolher(o.valor); onFechar(); }}>
              {o.texto}
              {o.valor === valor && <Check size={18} />}
            </button>
          ))}
        </div>
        {novo && <button className="suave" onClick={() => { onFechar(); onNovo(); }}><Plus size={15} /> {novo}</button>}
        <button className="secundario" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  );
}

export default function Selecao({ titulo, opcoes, valor, onEscolher, novo, onNovo }) {
  const [aberta, setAberta] = useState(false);
  const itens = opcoes.map((o) => (typeof o === 'string' ? { valor: o, texto: o } : o));

  return (
    <>
      <button type="button" className="selecao" aria-haspopup="listbox" aria-label={`${titulo}: ${itens.find((o) => o.valor === valor)?.texto ?? 'escolher'}`} onClick={() => setAberta(true)}>
        <span>{itens.find((o) => o.valor === valor)?.texto ?? 'Escolher'}</span>
        <ChevronDown size={18} />
      </button>
      {aberta && <Folha titulo={titulo} opcoes={itens} valor={valor} onEscolher={onEscolher} novo={novo} onNovo={onNovo} onFechar={() => setAberta(false)} />}
    </>
  );
}
