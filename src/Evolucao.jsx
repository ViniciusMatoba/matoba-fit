import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import Popup from './Popup.jsx';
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
  const [popup, setPopup] = useState(null); // 'carga' | 'peso' | 'metaPeso'
  const carga = historicoCarga(dados.treinos, nome);
  const pesos = [...dados.pesos].sort((a, b) => a.data.localeCompare(b.data));

  const registrarPeso = (texto) => {
    const valor = numero(texto);
    if (valor > 0) onPeso({ data: hoje(), valor });
  };
  const campo = (rotulo, valor, abrir) => (
    <button className="campo" onClick={abrir}>
      <span>{rotulo}</span>
      <strong>{valor ? kg(valor) : 'Definir'} <Pencil size={14} /></strong>
    </button>
  );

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
            {campo('Meta de carga', dados.metas[nome], () => setPopup('carga'))}
            <Projecao pontos={carga} meta={dados.metas[nome]} />
          </>
        ) : <p className="fraco">Registre um treino para ver o gráfico.</p>}
      </section>

      <section className="card">
        <h2>Peso corporal</h2>
        <Numeros pontos={pesos} />
        <Grafico pontos={pesos} cor="#10B981" />
        <button className="suave" onClick={() => setPopup('peso')}><Plus size={15} /> Anotar peso de hoje</button>
        {campo('Meta de peso', dados.metaPeso, () => setPopup('metaPeso'))}
        <Projecao pontos={pesos} meta={dados.metaPeso} />
      </section>

      {popup === 'carga' && <Popup numerico titulo={`Meta de carga em ${nome} (kg)`} inicial={dados.metas[nome] || ''} onFechar={() => setPopup(null)} onOk={(v) => onConfig({ metas: { ...dados.metas, [nome]: numero(v) } })} />}
      {popup === 'peso' && <Popup numerico titulo="Peso de hoje (kg)" onFechar={() => setPopup(null)} onOk={registrarPeso} />}
      {popup === 'metaPeso' && <Popup numerico titulo="Meta de peso (kg)" inicial={dados.metaPeso || ''} onFechar={() => setPopup(null)} onOk={(v) => onConfig({ metaPeso: numero(v) })} />}
    </>
  );
}
