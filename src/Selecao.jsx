import { useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';

// Lista de escolha dentro do app (no lugar do menu nativo do celular).
function Folha({ titulo, opcoes, valor, onEscolher, novo, onNovo, onEditar, onExcluir, onFechar }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    janela.querySelector('[aria-pressed="true"]')?.focus();
    return () => janela.close();
  }, []);

  return (
    <dialog ref={ref} className="folha" aria-label={titulo} onCancel={(e) => { e.preventDefault(); onFechar(); }} onClick={(e) => e.target === ref.current && onFechar()}>
      <div className="folha-corpo">
        <h2>{titulo}</h2>
        <div className="opcoes">
          {opcoes.map((o) => (
            <div className="opcao" key={o.valor}>
              <button className="escolha" aria-pressed={o.valor === valor} onClick={() => { onEscolher(o.valor); onFechar(); }}>
                {o.texto}
                {o.valor === valor && <Check size={18} />}
              </button>
              {o.editavel && (
                <>
                  <button className="icone" aria-label={`Editar ${o.texto}`} onClick={() => { onFechar(); onEditar(o.valor); }}><Pencil size={17} /></button>
                  <button className="icone" aria-label={`Excluir ${o.texto}`} onClick={() => { onFechar(); onExcluir(o.valor); }}><Trash2 size={17} /></button>
                </>
              )}
            </div>
          ))}
        </div>
        {novo && <button className="suave" onClick={() => { onFechar(); onNovo(); }}><Plus size={15} /> {novo}</button>}
        <button className="secundario" onClick={onFechar}>Fechar</button>
      </div>
    </dialog>
  );
}

export default function Selecao({ titulo, opcoes, valor, onEscolher, novo, onNovo, onEditar, onExcluir, rotulo }) {
  const [aberta, setAberta] = useState(false);
  const itens = opcoes.map((o) => (typeof o === 'string' ? { valor: o, texto: o } : o));

  return (
    <>
      {rotulo ? <button type="button" className="link" aria-haspopup="dialog" onClick={() => setAberta(true)}>{rotulo}</button> : (
      <button type="button" className="selecao" aria-haspopup="dialog" aria-label={`${titulo}: ${itens.find((o) => o.valor === valor)?.texto ?? 'escolher'}`} onClick={() => setAberta(true)}>
        <span>{itens.find((o) => o.valor === valor)?.texto ?? 'Escolher'}</span>
        <ChevronDown size={18} />
      </button>
      )}
      {aberta && <Folha titulo={titulo} opcoes={itens} valor={valor} onEscolher={onEscolher} novo={novo} onNovo={onNovo} onEditar={onEditar} onExcluir={onExcluir} onFechar={() => setAberta(false)} />}
    </>
  );
}
