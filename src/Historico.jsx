import { dataBR, distanciaKm, textoSeries } from './calculos';

export default function Historico({ treinos, onExcluir }) {
  const ordenados = [...treinos].sort((a, b) => b.data.localeCompare(a.data));
  if (!ordenados.length) return <p className="fraco">Nenhum treino registrado ainda.</p>;
  return ordenados.map((t) => (
    <section className="card" key={t.id}>
      <div className="linha">
        <strong>{dataBR(t.data)} · {t.tipos.join(' + ') || 'Cardio'}</strong>
        <button className="link" onClick={() => window.confirm(`Excluir o treino de ${dataBR(t.data)}?`) && onExcluir(t.id)}>Excluir</button>
      </div>
      <p className="fraco">{t.academia || 'Academia não informada'}</p>
      {t.exercicios.map((e) => (
        <div className="detalhe" key={e.nome}>
          <div>{e.nome}</div>
          <div className="fraco">{textoSeries(e.series)}</div>
        </div>
      ))}
      {t.cardios.map((c, i) => (
        <div className="linha detalhe" key={i}>
          <span>{c.tipo}</span>
          <span>
            {c.minutos} min
            {c.tipo === 'Esteira' && c.velocidade ? ` · ${c.velocidade} km/h · ${distanciaKm(c.minutos, c.velocidade).toLocaleString('pt-BR')} km` : ''}
          </span>
        </div>
      ))}
    </section>
  ));
}
