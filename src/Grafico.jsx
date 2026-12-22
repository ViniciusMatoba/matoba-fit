import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { projetar, hoje, dataBR } from './calculos';

const kg = (v) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`;

export function Grafico({ pontos, cor, formato = kg }) {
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
        <Tooltip formatter={(v) => [formato(v), '']} separator="" labelFormatter={dataBR} contentStyle={{ background: '#141526', border: '1px solid #2A2D4A' }} />
        <Area type="monotone" dataKey="valor" stroke={cor} strokeWidth={2} fill={`url(#g${cor.slice(1)})`} dot={{ r: 4, fill: cor, stroke: '#14152A', strokeWidth: 2 }} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Numeros({ pontos, melhor, formato = kg }) {
  if (!pontos.length) return null;
  const atual = pontos[pontos.length - 1].valor;
  const diferenca = atual - pontos[0].valor;
  const itens = [['Atual', formato(atual)], ...(melhor ? [['Recorde', formato(Math.max(...pontos.map((p) => p.valor)))]] : []), ['Desde o início', `${diferenca > 0 ? '+' : ''}${formato(diferenca)}`]];
  return <div className="numeros">{itens.map(([rotulo, valor]) => <div key={rotulo}><span>{rotulo}</span><strong>{valor}</strong></div>)}</div>;
}

export function Projecao({ pontos, meta, formato = kg }) {
  const r = projetar(pontos, meta, hoje());
  const ritmo = r.porSemana === undefined ? '' : ` (${r.porSemana > 0 ? '+' : ''}${formato(r.porSemana)} por semana)`;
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
