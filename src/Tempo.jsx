import { useEffect, useState } from 'react';
import { Play, Square, Timer } from 'lucide-react';

// O tempo é calculado pela hora do início, então vale mesmo com o app fechado.
const relogio = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');
};

export default function Tempo({ inicio, onIniciar, onFinalizar, onDescartar }) {
  const [agora, setAgora] = useState(Date.now);
  useEffect(() => {
    if (!inicio) return undefined;
    setAgora(Date.now());
    const marcador = setInterval(() => setAgora(Date.now()), 500);
    return () => clearInterval(marcador);
  }, [inicio]);

  if (!inicio) return <button className="principal iniciar" onClick={onIniciar}><Play size={18} /> Iniciar treino</button>;

  return (
    <section className="card tempo">
      <div className="linha">
        <span className="fraco"><Timer size={14} /> Treinando desde {new Date(inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
        <button className="link" onClick={onDescartar}>Descartar</button>
      </div>
      <strong role="timer">{relogio(agora - inicio)}</strong>
      <button className="principal" onClick={onFinalizar}><Square size={16} /> Finalizar treino</button>
    </section>
  );
}
