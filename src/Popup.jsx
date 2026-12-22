import { useLayoutEffect, useRef, useState } from 'react';

// Janela para digitar um valor, com OK e Cancelar. Fica no alto da tela para o
// teclado do celular não cobrir os botões; o "OK" do próprio teclado também confirma.
export default function Popup({ titulo, inicial = '', numerico, onOk, onFechar }) {
  const [valor, setValor] = useState(String(inicial));
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    janela.querySelector('input').focus();
    return () => janela.close();
  }, []);

  const confirmar = (e) => {
    e.preventDefault();
    onOk(valor.trim());
    onFechar();
  };

  return (
    <dialog ref={ref} className="popup" onCancel={(e) => { e.preventDefault(); onFechar(); }} onClick={(e) => e.target === ref.current && onFechar()}>
      <form onSubmit={confirmar}>
        <label>{titulo}
          <input value={valor} inputMode={numerico ? 'decimal' : 'text'} enterKeyHint="done" autoCapitalize="sentences" maxLength={60} onFocus={(e) => e.target.select()} onChange={(e) => setValor(e.target.value)} />
        </label>
        <div className="botoes">
          <button type="button" className="suave" onClick={onFechar}>Cancelar</button>
          <button className="principal">OK</button>
        </div>
      </form>
    </dialog>
  );
}
