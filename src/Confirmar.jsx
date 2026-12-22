import { useLayoutEffect, useRef } from 'react';

// Pergunta "tem certeza?" dentro do app.
export default function Confirmar({ titulo, texto, acao, onConfirmar, onFechar }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    return () => janela.close();
  }, []);

  return (
    <dialog ref={ref} className="popup" aria-label={titulo} onCancel={(e) => { e.preventDefault(); onFechar(); }}>
      <div className="versao-corpo">
        <h2>{titulo}</h2>
        <p className="fraco">{texto}</p>
        <div className="botoes">
          <button className="suave" onClick={onFechar}>Cancelar</button>
          <button className="principal perigo" onClick={() => { onConfirmar(); onFechar(); }}>{acao}</button>
        </div>
      </div>
    </dialog>
  );
}
