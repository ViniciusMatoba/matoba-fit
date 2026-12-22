import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import Popup from './Popup.jsx';
import Selecao from './Selecao.jsx';
import { Grafico, Numeros, Projecao } from './Grafico.jsx';
import Medidas from './Medidas.jsx';
import { historicoCarga, hoje, numero, temposPorDia, semanaDe, duracaoTexto } from './calculos';

const kg = (v) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`;

export default function Evolucao({ dados, onPeso, onMedida, onConfig }) {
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
  const tempos = temposPorDia(dados.treinos);
  const segunda = semanaDe(dados.treinos, hoje())[0].data;
  const naSemana = tempos.filter((p) => p.data >= segunda).reduce((s, p) => s + p.valor, 0);
  const media = tempos.reduce((s, p) => s + p.valor, 0) / (tempos.length || 1);
  const campo = (rotulo, valor, abrir) => (
    <button className="campo" onClick={abrir}>
      <span>{rotulo}</span>
      <strong>{valor ? kg(valor) : 'Definir'} <Pencil size={14} /></strong>
    </button>
  );

  return (
    <>
      <section className="card">
        <h2>Tempo de treino</h2>
        {tempos.length > 0 && (
          <div className="numeros">
            <div><span>Último</span><strong>{duracaoTexto(tempos[tempos.length - 1].valor)}</strong></div>
            <div><span>Média por dia</span><strong>{duracaoTexto(media)}</strong></div>
            <div><span>Esta semana</span><strong>{duracaoTexto(naSemana)}</strong></div>
          </div>
        )}
        <Grafico pontos={tempos} cor="#38BDF8" formato={duracaoTexto} />
      </section>

      <section className="card">
        <h2>Maior carga por exercício</h2>
        {nome ? (
          <>
            <Selecao titulo="Exercício" opcoes={nomes} valor={nome} onEscolher={setEscolhido} />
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

      <Medidas medidas={dados.medidas} metas={dados.metasMedidas} onMedida={onMedida} onConfig={onConfig} />

      {popup === 'carga' && <Popup numerico titulo={`Meta de carga em ${nome} (kg)`} inicial={dados.metas[nome] || ''} onFechar={() => setPopup(null)} onOk={(v) => onConfig({ metas: { ...dados.metas, [nome]: numero(v) } })} />}
      {popup === 'peso' && <Popup numerico titulo="Peso de hoje (kg)" onFechar={() => setPopup(null)} onOk={registrarPeso} />}
      {popup === 'metaPeso' && <Popup numerico titulo="Meta de peso (kg)" inicial={dados.metaPeso || ''} onFechar={() => setPopup(null)} onOk={(v) => onConfig({ metaPeso: numero(v) })} />}
    </>
  );
}
