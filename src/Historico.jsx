import { Trash2, MapPin, HeartPulse } from 'lucide-react';
import { dataBR, paraData, distanciaKm, volume, numero } from './calculos';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export default function Historico({ treinos, onExcluir }) {
  const ordenados = [...treinos].sort((a, b) => b.data.localeCompare(a.data));
  if (!ordenados.length) return <p className="vazio">Nenhum treino registrado ainda.<br />O primeiro aparece aqui depois de salvar.</p>;

  return ordenados.map((t) => {
    const total = volume(t.exercicios);
    return (
      <section className="card" key={t.id}>
        <div className="cabeca">
          <div className="data">
            <b>{paraData(t.data).getDate()}</b>
            <span>{MESES[paraData(t.data).getMonth()]}</span>
          </div>
          <div className="resumo">
            <strong>{t.tipos.join(' + ') || 'Cardio'}</strong>
            <span className="fraco"><MapPin size={12} /> {t.academia || 'Academia não informada'}</span>
            {total > 0 && <span className="fraco">Volume {total.toLocaleString('pt-BR')} kg</span>}
          </div>
          <button className="icone" aria-label={`Excluir o treino de ${dataBR(t.data)}`} onClick={() => window.confirm(`Excluir o treino de ${dataBR(t.data)}?`) && onExcluir(t.id)}><Trash2 size={17} /></button>
        </div>
        {t.exercicios.map((e) => (
          <div className="feito-ex" key={e.nome}>
            <span>{e.nome}</span>
            <div className="pilulas">
              {e.series.map((s, i) => (
                <span key={i}>{s.reps || '?'} × <b>{numero(s.carga) ? `${numero(s.carga).toLocaleString('pt-BR')} kg` : '—'}</b></span>
              ))}
            </div>
          </div>
        ))}
        {t.cardios.map((c, i) => (
          <div className="cardio" key={i}>
            <HeartPulse size={15} />
            <span>
              {c.tipo} · {c.minutos} min
              {c.tipo === 'Esteira' && c.velocidade ? ` · ${c.velocidade} km/h · ${distanciaKm(c.minutos, c.velocidade).toLocaleString('pt-BR')} km` : ''}
            </span>
          </div>
        ))}
      </section>
    );
  });
}
