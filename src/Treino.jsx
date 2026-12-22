import { useState } from 'react';
import { TIPOS, EXERCICIOS, CARDIOS } from './dados';
import { hoje, numero, distanciaKm, ultimoRegistro, dataBR } from './calculos';

const vazio = (dados) => ({
  data: hoje(),
  academia: [...dados.treinos].sort((a, b) => b.data.localeCompare(a.data))[0]?.academia || '',
  tipos: [],
  exercicios: [],
  cardios: [],
});

export default function Treino({ dados, onSalvar }) {
  const [form, setForm] = useState(() => vazio(dados));
  const [novaAcademia, setNovaAcademia] = useState(null);
  const [outro, setOutro] = useState('');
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
    const academia = (novaAcademia ?? form.academia).trim();
    const cardios = form.cardios.filter((c) => numero(c.minutos) > 0);
    if (!form.data) return setAviso('Escolha a data.');
    if (!form.exercicios.length && !cardios.length) return setAviso('Adicione um exercício ou um cardio com tempo.');
    if (form.exercicios.length && !form.tipos.length) return setAviso('Marque o tipo de treino.');
    onSalvar({ ...form, id: `t-${Date.now()}`, academia, cardios });
    setForm({ ...vazio(dados), academia });
    setNovaAcademia(null);
    setAviso(`Treino de ${dataBR(form.data)} salvo.`);
  };

  return (
    <>
      <section className="card">
        <label>Data
          <input type="date" value={form.data} max={hoje()} onChange={(e) => mudar({ data: e.target.value })} />
        </label>
        {novaAcademia === null ? (
          <label>Academia
            <select value={form.academia} onChange={(e) => (e.target.value === '+' ? setNovaAcademia('') : mudar({ academia: e.target.value }))}>
              <option value="">Não informada</option>
              {dados.academias.map((a) => <option key={a}>{a}</option>)}
              <option value="+">+ Cadastrar outra</option>
            </select>
          </label>
        ) : (
          <label>Nome da academia
            <input autoFocus value={novaAcademia} onChange={(e) => setNovaAcademia(e.target.value)} />
          </label>
        )}
      </section>

      <section className="card">
        <h2>Tipo de treino</h2>
        <div className="chips">
          {TIPOS.map((t) => (
            <button key={t} className={form.tipos.includes(t) ? 'chip ativo' : 'chip'} aria-pressed={form.tipos.includes(t)} onClick={() => alternarTipo(t)}>{t}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Exercícios</h2>
        {form.exercicios.map((e, i) => (
          <div className="item" key={e.nome}>
            <div className="linha">
              <strong>{e.nome}</strong>
              <button className="link" onClick={() => remover('exercicios', i)}>Remover</button>
            </div>
            {e.series.map((s, j) => (
              <div className="serie" key={j}>
                <span className="fraco">{j + 1}ª</span>
                <label>Repetições<input inputMode="numeric" value={s.reps} onFocus={(ev) => ev.target.select()} onChange={(ev) => mudarSerie(i, j, 'reps', ev.target.value)} /></label>
                <label>Carga (kg)<input inputMode="decimal" value={s.carga} onFocus={(ev) => ev.target.select()} onChange={(ev) => mudarSerie(i, j, 'carga', ev.target.value)} /></label>
                <button className="link" aria-label={`Remover a ${j + 1}ª série de ${e.nome}`} disabled={e.series.length === 1} onClick={() => mudarItem('exercicios', i, { series: e.series.filter((_, k) => k !== j) })}>✕</button>
              </div>
            ))}
            <button className="secundario" onClick={() => mudarItem('exercicios', i, { series: [...e.series, { ...e.series[e.series.length - 1] }] })}>+ Série</button>
          </div>
        ))}
        {form.tipos.length === 0 && <p className="fraco">Marque o tipo de treino para ver os exercícios.</p>}
        <div className="chips">
          {sugestoes.map((n) => <button key={n} className="chip" onClick={() => adicionarExercicio(n)}>+ {n}</button>)}
        </div>
        <div className="linha">
          <input placeholder="Outro exercício" value={outro} onChange={(e) => setOutro(e.target.value)} />
          <button className="secundario" onClick={() => { adicionarExercicio(outro.trim()); setOutro(''); }}>Adicionar</button>
        </div>
      </section>

      <section className="card">
        <h2>Cardio</h2>
        {form.cardios.map((c, i) => (
          <div className="item" key={i}>
            <div className="linha">
              <select aria-label="Tipo de cardio" value={c.tipo} onChange={(e) => mudarItem('cardios', i, { tipo: e.target.value })}>
                {CARDIOS.map((x) => <option key={x}>{x}</option>)}
              </select>
              <button className="link" onClick={() => remover('cardios', i)}>Remover</button>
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
          </div>
        ))}
        <button className="secundario" onClick={() => mudar({ cardios: [...form.cardios, { tipo: 'Esteira', minutos: '', velocidade: '' }] })}>+ Adicionar cardio</button>
      </section>

      {aviso && <p className="aviso" role="status">{aviso}</p>}
      <button className="principal" onClick={salvarTreino}>Salvar treino</button>
    </>
  );
}
