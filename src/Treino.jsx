import { useState } from 'react';
import Popup from './Popup.jsx';
import Musculos from './Musculos.jsx';
import Confirmar from './Confirmar.jsx';
import Selecao from './Selecao.jsx';
import { Calendar, Check, MapPin, Minus, Plus, Trash2, X, Dumbbell, HeartPulse } from 'lucide-react';
import { TIPOS, EXERCICIOS, CARDIOS } from './dados';
import { hoje, numero, distanciaKm, ultimoRegistro, dataBR, semanaDe, volume } from './calculos';

const vazio = (dados) => ({
  data: hoje(),
  // A academia do último treino, se ela ainda estiver cadastrada.
  academia: [...dados.treinos].sort((a, b) => b.data.localeCompare(a.data)).map((t) => t.academia).find((a) => dados.academias.includes(a)) || '',
  tipos: [],
  exercicios: [],
  cardios: [],
});

export default function Treino({ dados, onSalvar, onAcademia, onRenomearAcademia, onExcluirAcademia }) {
  const [form, setForm] = useState(() => vazio(dados));
  const [popup, setPopup] = useState(null); // 'academia' | 'exercicio'
  const [editando, setEditando] = useState(null); // nome da academia
  const [excluindo, setExcluindo] = useState(null);
  const [aviso, setAviso] = useState('');

  const mudar = (parte) => { setForm((f) => ({ ...f, ...parte })); setAviso(''); };
  const mudarItem = (lista, i, parte) =>
    mudar({ [lista]: form[lista].map((x, j) => (j === i ? { ...x, ...parte } : x)) });
  const remover = (lista, i) => mudar({ [lista]: form[lista].filter((_, j) => j !== i) });

  const alternarTipo = (t) =>
    mudar({ tipos: form.tipos.includes(t) ? form.tipos.filter((x) => x !== t) : [...form.tipos, t] });

  const adicionarExercicio = (nome) => {
    if (!nome || form.exercicios.some((e) => e.nome === nome)) return;
    const u = ultimoRegistro(dados.treinos, nome);
    const series = u ? u.series.map((s) => ({ ...s })) : Array.from({ length: 3 }, () => ({ reps: '12', carga: '' }));
    mudar({ exercicios: [...form.exercicios, { nome, series }] });
  };

  // Ao digitar a carga, as séries seguintes que tinham o mesmo valor acompanham,
  // para não repetir o número quando a carga não muda.
  const mudarSerie = (i, j, campo, valor) => {
    const series = form.exercicios[i].series;
    const antes = series[j][campo];
    let acompanha = true;
    mudarItem('exercicios', i, { series: series.map((s, k) => {
      if (k === j) return { ...s, [campo]: valor };
      if (k < j) return s;
      acompanha = acompanha && campo === 'carga' && s.carga === antes;
      return acompanha ? { ...s, carga: valor } : s;
    }) });
  };

  // Sugestões: exercícios dos tipos marcados, incluindo os que a pessoa já criou.
  const criados = dados.treinos
    .filter((t) => t.tipos.some((x) => form.tipos.includes(x)) && t.tipos.length === 1)
    .flatMap((t) => t.exercicios.map((e) => e.nome));
  const sugestoes = [...new Set([...form.tipos.flatMap((t) => EXERCICIOS[t]), ...criados])]
    .filter((n) => !form.exercicios.some((e) => e.nome === n));

  const salvarTreino = () => {
    const academia = form.academia;
    const cardios = form.cardios.filter((c) => numero(c.minutos) > 0);
    if (!form.data) return setAviso('Escolha a data.');
    if (!form.exercicios.length && !cardios.length) return setAviso('Adicione um exercício ou um cardio com tempo.');
    if (form.exercicios.length && !form.tipos.length) return setAviso('Marque o tipo de treino.');
    onSalvar({ ...form, id: `t-${Date.now()}`, academia, cardios });
    setForm({ ...vazio(dados), academia });
    const total = volume(form.exercicios);
    setAviso(`Treino de ${dataBR(form.data)} salvo.${total ? ` Volume: ${total.toLocaleString('pt-BR')} kg.` : ''}`);
  };

  const semana = semanaDe(dados.treinos, hoje());
  const feitos = semana.filter((d) => d.treinou).length;
  const passoCarga = (i, j, delta) => {
    const atual = numero(form.exercicios[i].series[j].carga);
    mudarSerie(i, j, 'carga', String(Math.max(0, atual + delta)).replace('.', ','));
  };
  const temConteudo = form.exercicios.length > 0 || form.cardios.length > 0;

  return (
    <>
      <section className="semana">
        <div className="linha">
          <span>Sua semana</span>
          <strong>{feitos} {feitos === 1 ? 'treino' : 'treinos'}</strong>
        </div>
        <div className="dias">
          {semana.map((d, i) => (
            <div key={d.data} className={`dia${d.treinou ? ' feito' : ''}${d.hoje ? ' hoje' : ''}`} aria-label={`${dataBR(d.data)}: ${d.treinou ? 'treinou' : 'sem treino'}`}>
              <span>{'STQQSSD'[i]}</span>
              <b>{d.treinou ? <Check size={16} strokeWidth={3} /> : Number(d.data.slice(8))}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <label><span><Calendar size={14} /> Data</span>
          <input type="date" value={form.data} max={hoje()} onChange={(e) => mudar({ data: e.target.value })} />
        </label>
        <div className="campo-rotulo">
          <span><MapPin size={14} /> Academia</span>
          <Selecao titulo="Academia" valor={form.academia} onEscolher={(a) => mudar({ academia: a })} novo="Cadastrar outra" onNovo={() => setPopup('academia')} onEditar={setEditando} onExcluir={setExcluindo}
            opcoes={[{ valor: '', texto: 'Não informada' }, ...[...new Set([...dados.academias, form.academia].filter(Boolean))].map((a) => ({ valor: a, texto: a, editavel: true }))]} />
        </div>
        <button className="suave" onClick={() => setPopup('academia')}><Plus size={15} /> Cadastrar academia</button>
      </section>

      <h2 className="titulo">O que vai treinar?</h2>
      <div className="tipos">
        {TIPOS.map((t) => (
          <button key={t} className={form.tipos.includes(t) ? 'tipo ativo' : 'tipo'} aria-pressed={form.tipos.includes(t)} onClick={() => alternarTipo(t)}>{t}</button>
        ))}
      </div>

      {form.tipos.length > 0 && <Musculos tipos={form.tipos} />}

      <h2 className="titulo"><Dumbbell size={17} /> Exercícios</h2>
      {form.exercicios.map((e, i) => (
        <section className="card" key={e.nome}>
          <div className="linha">
            <strong className="nome">{e.nome}</strong>
            <button className="icone" aria-label={`Remover ${e.nome}`} onClick={() => remover('exercicios', i)}><Trash2 size={17} /></button>
          </div>
          <div className="serie cabecalho"><span>Série</span><span>Reps</span><span>Carga (kg)</span><span /></div>
          {e.series.map((s, j) => (
            <div className="serie" key={j}>
              <b className="numero">{j + 1}</b>
              <input aria-label={`Repetições da série ${j + 1}`} inputMode="numeric" value={s.reps} onFocus={(ev) => ev.target.select()} onChange={(ev) => mudarSerie(i, j, 'reps', ev.target.value)} />
              <div className="passo">
                <button aria-label={`Diminuir carga da série ${j + 1}`} onClick={() => passoCarga(i, j, -1)}><Minus size={16} /></button>
                <input aria-label={`Carga da série ${j + 1} em kg`} inputMode="decimal" placeholder="0" value={s.carga} onFocus={(ev) => ev.target.select()} onChange={(ev) => mudarSerie(i, j, 'carga', ev.target.value)} />
                <button aria-label={`Aumentar carga da série ${j + 1}`} onClick={() => passoCarga(i, j, 1)}><Plus size={16} /></button>
              </div>
              <button className="icone" aria-label={`Remover a série ${j + 1} de ${e.nome}`} disabled={e.series.length === 1} onClick={() => mudarItem('exercicios', i, { series: e.series.filter((_, k) => k !== j) })}><X size={16} /></button>
            </div>
          ))}
          <button className="suave" onClick={() => mudarItem('exercicios', i, { series: [...e.series, { ...e.series[e.series.length - 1] }] })}><Plus size={15} /> Adicionar série</button>
        </section>
      ))}

      <section className="card">
        {form.tipos.length === 0
          ? <p className="fraco">Escolha o tipo de treino acima para ver os exercícios.</p>
          : (
            <div className="chips">
              {sugestoes.map((n) => <button key={n} className="chip" onClick={() => adicionarExercicio(n)}><Plus size={14} /> {n}</button>)}
            </div>
          )}
        <button className="suave" onClick={() => setPopup('exercicio')}><Plus size={15} /> Outro exercício</button>
      </section>

      <h2 className="titulo"><HeartPulse size={17} /> Cardio</h2>
      {form.cardios.map((c, i) => (
        <section className="card" key={i}>
          <div className="linha">
            <Selecao titulo="Tipo de cardio" opcoes={CARDIOS} valor={c.tipo} onEscolher={(tipo) => mudarItem('cardios', i, { tipo })} />
            <button className="icone" aria-label="Remover cardio" onClick={() => remover('cardios', i)}><Trash2 size={17} /></button>
          </div>
          <div className="tres">
            <label>Tempo (min)<input inputMode="numeric" value={c.minutos} onChange={(e) => mudarItem('cardios', i, { minutos: e.target.value })} /></label>
            {c.tipo === 'Esteira' && (
              <>
                <label>Veloc. (km/h)<input inputMode="decimal" value={c.velocidade} onChange={(e) => mudarItem('cardios', i, { velocidade: e.target.value })} /></label>
                <div className="calculado">Distância<strong>{distanciaKm(c.minutos, c.velocidade).toLocaleString('pt-BR')} km</strong></div>
              </>
            )}
          </div>
        </section>
      ))}
      <button className="suave largo" onClick={() => mudar({ cardios: [...form.cardios, { tipo: 'Esteira', minutos: '', velocidade: '' }] })}><Plus size={15} /> Adicionar cardio</button>

      {popup === 'academia' && (
        <Popup titulo="Nome da academia" onFechar={() => setPopup(null)} onOk={(nome) => { if (nome) { onAcademia(nome); mudar({ academia: nome }); } }} />
      )}
      {editando && (
        <Popup titulo="Editar academia" inicial={editando} onFechar={() => setEditando(null)} onOk={(nome) => {
          if (!nome || nome === editando) return;
          onRenomearAcademia(editando, nome);
          if (form.academia === editando) mudar({ academia: nome });
        }} />
      )}
      {excluindo && (
        <Confirmar titulo="Excluir academia?" texto={`"${excluindo}" sai da lista. Os treinos já registrados nela continuam no histórico.`} acao="Excluir"
          onFechar={() => setExcluindo(null)} onConfirmar={() => { onExcluirAcademia(excluindo); if (form.academia === excluindo) mudar({ academia: '' }); }} />
      )}
      {popup === 'exercicio' && (
        <Popup titulo="Nome do exercício" onFechar={() => setPopup(null)} onOk={adicionarExercicio} />
      )}

      <div className={temConteudo ? 'salvar fixo' : 'salvar'}>
        {aviso && <p className="aviso" role="status">{aviso}</p>}
        <button className="principal" onClick={salvarTreino}><Check size={18} /> Salvar treino</button>
      </div>
    </>
  );
}
