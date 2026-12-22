import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { historicoCarga, projetar, hoje, dataBR, numero } from './calculos';

const kg = (v) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`;

function Grafico({ pontos, cor }) {
  if (!pontos.length) return <p className="fraco">Sem registros ainda.</p>;
  return (
    <ResponsiveContainer width="100%" height={190}>
      <AreaChart data={pontos} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id={`g${cor.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cor} stopOpacity={0.35} />
            <stop offset="100%" stopColor={cor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#2A2D4A" vertical={false} />
        <XAxis axisLine={false} tickLine={false} minTickGap={16} dataKey="data" tickFormatter={(d) => dataBR(d).slice(0, 5)} stroke="#A1A5C1" fontSize={11} />
        <YAxis axisLine={false} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} stroke="#A1A5C1" fontSize={11} tickFormatter={(v) => Math.round(v)} />
        <Tooltip formatter={(v) => [kg(v), '']} separator="" labelFormatter={dataBR} contentStyle={{ background: '#141526', border: '1px solid #2A2D4A' }} />
        <Area type="monotone" dataKey="valor" stroke={cor} strokeWidth={2} fill={`url(#g${cor.slice(1)})`} dot={{ r: 4, fill: cor, stroke: '#14152A', strokeWidth: 2 }} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function Numeros({ pontos, melhor }) {
  if (!pontos.length) return null;
  const atual = pontos[pontos.length - 1].valor;
  const diferenca = atual - pontos[0].valor;
  const itens = [['Atual', kg(atual)], ...(melhor ? [['Recorde', kg(Math.max(...pontos.map((p) => p.valor)))]] : []), ['Desde o início', `${diferenca > 0 ? '+' : ''}${kg(diferenca)}`]];
  return <div className="numeros">{itens.map(([rotulo, valor]) => <div key={rotulo}><span>{rotulo}</span><strong>{valor}</strong></div>)}</div>;
}

function Projecao({ pontos, meta }) {
  const r = projetar(pontos, meta, hoje());
  const ritmo = r.porSemana === undefined ? '' : ` (${r.porSemana > 0 ? '+' : ''}${kg(r.porSemana)} por semana)`;
  const texto = {
    'sem-meta': 'Defina uma meta para ver a previsão.',
    'poucos-dados': 'Ainda sem dados suficientes: são precisos 4 registros em pelo menos 2 semanas.',
    alcancada: 'Meta alcançada!',
    'sem-avanco': `No ritmo atual não há avanço em direção à meta${ritmo}.`,
    distante: `No ritmo atual a meta levaria mais de 2 anos${ritmo}.`,
    ok: r.data && `No ritmo atual, você chega lá por volta de ${dataBR(r.data)}${ritmo}.`,
  }[r.status];
  return <p className="aviso">{texto}</p>;
}

export default function Evolucao({ dados, onPeso, onConfig }) {
  const nomes = [...new Set(dados.treinos.flatMap((t) => t.exercicios.map((e) => e.nome)))].sort();
  const [escolhido, setEscolhido] = useState('');
  const nome = nomes.includes(escolhido) ? escolhido : nomes[0] || '';
  const [peso, setPeso] = useState('');
  const carga = historicoCarga(dados.treinos, nome);
  const pesos = [...dados.pesos].sort((a, b) => a.data.localeCompare(b.data));

  const registrarPeso = () => {
    const valor = numero(peso);
    if (valor <= 0) return;
    onPeso({ data: hoje(), valor });
    setPeso('');
  };

  return (
    <>
      <section className="card">
        <h2>Maior carga por exercício</h2>
        {nome ? (
          <>
            <select aria-label="Exercício" value={nome} onChange={(e) => setEscolhido(e.target.value)}>
              {nomes.map((n) => <option key={n}>{n}</option>)}
            </select>
            <Numeros pontos={carga} melhor />
            <Grafico pontos={carga} cor="#6366F1" />
            <label>Meta de carga (kg)
              <input key={nome} inputMode="decimal" defaultValue={dados.metas[nome] || ''} onBlur={(e) => onConfig({ metas: { ...dados.metas, [nome]: numero(e.target.value) } })} />
            </label>
            <Projecao pontos={carga} meta={dados.metas[nome]} />
          </>
        ) : <p className="fraco">Registre um treino para ver o gráfico.</p>}
      </section>

      <section className="card">
        <h2>Peso corporal</h2>
        <Numeros pontos={pesos} />
        <Grafico pontos={pesos} cor="#10B981" />
        <div className="linha">
          <input aria-label="Peso de hoje em kg" placeholder="Peso de hoje (kg)" inputMode="decimal" value={peso} onChange={(e) => setPeso(e.target.value)} />
          <button className="secundario" onClick={registrarPeso}>Anotar</button>
        </div>
        <label>Meta de peso (kg)
          <input key={dados.metaPeso} inputMode="decimal" defaultValue={dados.metaPeso || ''} onBlur={(e) => onConfig({ metaPeso: numero(e.target.value) })} />
        </label>
        <Projecao pontos={pesos} meta={dados.metaPeso} />
      </section>
    </>
  );
}
