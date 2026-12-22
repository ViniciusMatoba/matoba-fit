import { useEffect, useState } from 'react';
import Popup from './Popup.jsx';
import Musculos from './Musculos.jsx';
import Confirmar from './Confirmar.jsx';
import Selecao from './Selecao.jsx';
import { Calendar, Check, MapPin, Minus, Plus, Trash2, X, Dumbbell, HeartPulse, BookmarkPlus, Trophy, Pencil } from 'lucide-react';
import { TIPOS, EXERCICIOS, CARDIOS } from './dados';
import { hoje, numero, distanciaKm, ultimoRegistro, dataBR, semanaDe, volume, recordes, duracaoTexto, paraTexto } from './calculos';
import { salvarFicha, abrirFicha, proximoNome } from './fichas';
import { temConteudo, lerRascunho, guardarRascunho } from './rascunho';
import Tempo from './Tempo.jsx';

const vazio = (dados) => ({
  data: hoje(),
  // A academia do último treino, se ela ainda estiver cadastrada.
  academia: [...dados.treinos].sort((a, b) => b.data.localeCompare(a.data)).map((t) => t.academia).find((a) => dados.academias.includes(a)) || '',
  tipos: [],
  exercicios: [],
  cardios: [],
});

// Com "editar", a tela altera um treino salvo; sem ele, registra um novo (com rascunho).
export default function Treino({ dados, onSalvar, onAcademia, onRenomearAcademia, onExcluirAcademia, onConfig, chave, editar, onFechar }) {
  const [recuperado, setRecuperado] = useState(() => !editar && lerRascunho(chave));
  const [form, setForm] = useState(() => (editar ? structuredClone(editar) : recuperado || vazio(dados)));
  const [fichaPopup, setFichaPopup] = useState(null); // { nome, inicial, ficha }
  const [confirmar, setConfirmar] = useState(null); // { titulo, texto, acao, fazer }
  useEffect(() => { if (!editar) guardarRascunho(chave, form); }, [chave, editar, form]);

  // Hora em que o treino começou: fica no aparelho até finalizar.
  const chaveInicio = `${chave}:inicio`;
  const [inicio, setInicio] = useState(() => (editar ? 0 : Number(localStorage.getItem(chaveInicio)) || 0));
  const marcarInicio = (hora) => {
    try {
      if (hora) localStorage.setItem(chaveInicio, String(hora));
      else localStorage.removeItem(chaveInicio);
    } catch { /* sem armazenamento: o tempo vale enquanto o app estiver aberto */ }
    setInicio(hora);
  };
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

  const aplicarFicha = (id) => {
    const ficha = dados.fichas.find((f) => f.id === id);
    const fazer = () => mudar(abrirFicha(ficha, dados.treinos));
    if (!form.exercicios.length && !form.cardios.length) return fazer();
    setConfirmar({ titulo: `Usar ${ficha.nome}?`, texto: 'O que já está preenchido neste treino será substituído.', acao: 'Substituir', fazer });
  };

  const descartar = () => setConfirmar({
    titulo: 'Descartar o treino em andamento?', texto: 'O que foi preenchido e ainda não foi salvo será apagado.', acao: 'Descartar',
    fazer: () => { setForm(vazio(dados)); setRecuperado(null); setAviso(''); },
  });

  // Grava o que está na tela. "duracao" vem quando o treino é finalizado.
  const salvarTreino = (duracao) => {
    const academia = form.academia;
    const cardios = form.cardios.filter((c) => numero(c.minutos) > 0);
    const falha = !form.data ? 'Escolha a data.'
      : !form.exercicios.length && !cardios.length && !(editar && form.duracao) ? 'Adicione um exercício ou um cardio com tempo.'
        : form.exercicios.length && !form.tipos.length ? 'Marque o tipo de treino.' : '';
    if (falha) { setAviso(falha); return false; }
    // Um registro só com o tempo do mesmo dia vira parte deste treino, sem contar duas vezes.
    const soTempo = !editar && dados.treinos.find((t) => t.data === form.data && !t.exercicios.length && !t.cardios.length && !t.exemplo);
    const anterior = soTempo?.duracao || 0;
    const tempo = duracao ? anterior + duracao : form.duracao || anterior;

    const { exemplo, ...base } = form;
    const exercicios = form.exercicios.map((e) => ({ nome: e.nome, series: e.series.map(({ reps, carga }) => ({ reps, carga })) }));
    onSalvar({ ...base, id: editar ? editar.id : soTempo?.id || `t-${Date.now()}`, academia, exercicios, cardios, ...(tempo ? { duracao: tempo } : {}) });
    if (editar) { onFechar(); return true; }
    const novos = recordes(dados.treinos, exercicios).map((r) => `${r.nome} (${r.carga.toLocaleString('pt-BR')} kg)`);
    setForm({ ...vazio(dados), academia });
    setRecuperado(null);
    const total = volume(exercicios);
    setAviso(`Treino de ${dataBR(form.data)} salvo.${tempo ? ` Tempo: ${duracaoTexto(tempo)}.` : ''}${total ? ` Volume: ${total.toLocaleString('pt-BR')} kg.` : ''}${novos.length ? ` Recorde em ${novos.join(', ')}!` : ''}${inicio && !tempo ? ' O tempo entra quando você finalizar.' : ''}`);
    return true;
  };

  const minutosValidos = (v) => Math.min(600, Math.max(0, Math.round(numero(v))));
  const temRegistro = () => form.exercicios.length > 0 || form.cardios.some((c) => numero(c.minutos) > 0);

  // Sem nada na tela, o tempo vai para o treino já salvo no dia (ou cria um só com o tempo).
  // Pelo cronômetro ele soma; informado à mão, substitui.
  const registrarTempo = (data, duracao, somar) => {
    const salvo = dados.treinos.filter((t) => t.data === data && !t.exemplo).sort((a, b) => b.id.localeCompare(a.id))[0];
    onSalvar(salvo
      ? { ...salvo, duracao: (somar ? salvo.duracao || 0 : 0) + duracao }
      : { id: `t-${Date.now()}`, data, academia: form.academia, tipos: form.tipos, exercicios: [], cardios: [], duracao });
    setForm({ ...vazio(dados), academia: form.academia });
    setRecuperado(null);
    setAviso(`Tempo de ${duracaoTexto(duracao)} registrado em ${dataBR(data)}.`);
  };

  const finalizar = (minutos) => {
    const duracao = minutosValidos(minutos);
    if (!duracao) return;
    if (temRegistro()) { if (salvarTreino(duracao)) marcarInicio(0); return; }
    registrarTempo(paraTexto(new Date(inicio)), duracao, true);
    marcarInicio(0);
  };

  // Para quando esqueceu de iniciar. Com exercícios na tela, entra ao salvar o treino.
  const informarTempo = (minutos) => {
    const duracao = minutosValidos(minutos);
    if (temRegistro()) return mudar({ duracao });
    if (duracao && form.data) registrarTempo(form.data, duracao, false);
  };

  const semana = semanaDe(dados.treinos, hoje());
  const feitos = semana.filter((d) => d.treinou).length;
  const passoCarga = (i, j, delta) => {
    const atual = numero(form.exercicios[i].series[j].carga);
    mudarSerie(i, j, 'carga', String(Math.max(0, atual + delta)).replace('.', ','));
  };
  const preenchido = form.exercicios.length > 0 || form.cardios.length > 0;
  const batidos = editar ? [] : recordes(dados.treinos, form.exercicios);
  const meta = dados.metaSemanal;

  return (
    <>
      {editar ? (
        <div className="linha cabeca-edicao">
          <h2>Editando o treino de {dataBR(editar.data)}</h2>
          <button className="link" onClick={onFechar}>Cancelar</button>
        </div>
      ) : (
      <section className="semana">
        <div className="linha">
          <span>Sua semana</span>
          <strong>{meta ? `${feitos} de ${meta} treinos` : `${feitos} ${feitos === 1 ? 'treino' : 'treinos'}`}</strong>
        </div>
        <div className="dias">
          {semana.map((d, i) => (
            <div key={d.data} className={`dia${d.treinou ? ' feito' : ''}${d.hoje ? ' hoje' : ''}`} aria-label={`${dataBR(d.data)}: ${d.treinou ? 'treinou' : 'sem treino'}`}>
              <span>{'STQQSSD'[i]}</span>
              <b>{d.treinou ? <Check size={16} strokeWidth={3} /> : Number(d.data.slice(8))}</b>
            </div>
          ))}
        </div>
        {meta > 0 && <div className="progresso" role="progressbar" aria-valuemin="0" aria-valuemax={meta} aria-valuenow={Math.min(feitos, meta)}><i style={{ width: `${Math.min(100, (feitos / meta) * 100)}%` }} /></div>}
        <button className="meta-semana" onClick={() => setFichaPopup({ tipo: 'meta' })}>
          {!meta ? 'Definir meta semanal' : feitos >= meta ? 'Meta da semana cumprida! Alterar meta' : `Faltam ${meta - feitos} para a meta. Alterar`}
        </button>
      </section>
      )}

      {!editar && (
        <Tempo inicio={inicio} onIniciar={() => { marcarInicio(Date.now()); setAviso(''); }}
          onFinalizar={() => setFichaPopup({ tipo: 'finalizar', minutos: Math.max(1, Math.round((Date.now() - inicio) / 60000)) })}
          onDescartar={() => setConfirmar({ titulo: 'Descartar o tempo?', texto: 'O tempo deste treino não será registrado. Os exercícios preenchidos continuam na tela.', acao: 'Descartar', fazer: () => marcarInicio(0) })} />
      )}

      {!editar && !inicio && (
        <button className="link manual" onClick={() => setFichaPopup({ tipo: 'manual' })}>
          {form.duracao ? `Tempo informado: ${duracaoTexto(form.duracao)}. Alterar` : 'Esqueceu de iniciar? Informar o tempo'}
        </button>
      )}

      {recuperado && temConteudo(form) && (
        <div className="exemplo">
          <span>Treino em andamento recuperado</span>
          <button className="link" onClick={descartar}>Descartar</button>
        </div>
      )}

      {!editar && dados.fichas.length > 0 && (
        <section className="fichas">
          <div className="linha">
            <h2>Minhas fichas</h2>
            <Selecao titulo="Gerenciar fichas" rotulo="Gerenciar" opcoes={dados.fichas.map((f) => ({ valor: f.id, texto: f.nome, editavel: true }))} valor="" onEscolher={aplicarFicha}
              onEditar={(id) => setFichaPopup({ tipo: 'renomear', ficha: dados.fichas.find((f) => f.id === id) })}
              onExcluir={(id) => {
                const ficha = dados.fichas.find((f) => f.id === id);
                setConfirmar({ titulo: 'Excluir ficha?', texto: `"${ficha.nome}" sai das fichas. Os treinos registrados continuam no histórico.`, acao: 'Excluir', fazer: () => onConfig({ fichas: dados.fichas.filter((f) => f.id !== id) }) });
              }} />
          </div>
          <div className="chips">
            {dados.fichas.map((f) => <button key={f.id} className="chip" onClick={() => aplicarFicha(f.id)}>{f.nome}</button>)}
          </div>
        </section>
      )}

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

      {editar && (
        <button className="campo duracao" onClick={() => setFichaPopup({ tipo: 'duracao' })}>
          <span>Tempo de treino</span>
          <strong>{form.duracao ? duracaoTexto(form.duracao) : 'Informar'} <Pencil size={14} /></strong>
        </button>
      )}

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
          {batidos.some((r) => r.nome === e.nome) && <p className="recorde"><Trophy size={14} /> Novo recorde de carga!</p>}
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

      {preenchido && !editar && (
        <button className="suave largo ficha-nova" onClick={() => setFichaPopup({ tipo: 'nova' })}><BookmarkPlus size={15} /> Salvar como ficha</button>
      )}

      {fichaPopup?.tipo === 'finalizar' && (
        <Popup numerico titulo="Finalizar: tempo de treino (min)" inicial={fichaPopup.minutos} onFechar={() => setFichaPopup(null)} onOk={finalizar} />
      )}
      {fichaPopup?.tipo === 'manual' && (
        <Popup numerico titulo={`Tempo de treino em ${dataBR(form.data || hoje())} (min)`} inicial={form.duracao || ''} onFechar={() => setFichaPopup(null)} onOk={informarTempo} />
      )}
      {fichaPopup?.tipo === 'duracao' && (
        <Popup numerico titulo="Tempo de treino (min)" inicial={form.duracao || ''} onFechar={() => setFichaPopup(null)} onOk={(v) => mudar({ duracao: minutosValidos(v) })} />
      )}
      {fichaPopup?.tipo === 'nova' && (
        <Popup titulo="Nome da ficha" inicial={proximoNome(dados.fichas)} onFechar={() => setFichaPopup(null)} onOk={(nome) => {
          if (!nome) return;
          onConfig({ fichas: salvarFicha(dados.fichas, nome, form) });
          setAviso(`Ficha "${nome}" salva.`);
        }} />
      )}
      {fichaPopup?.tipo === 'renomear' && (
        <Popup titulo="Nome da ficha" inicial={fichaPopup.ficha.nome} onFechar={() => setFichaPopup(null)} onOk={(nome) => {
          if (nome) onConfig({ fichas: dados.fichas.map((f) => (f.id === fichaPopup.ficha.id ? { ...f, nome } : f)) });
        }} />
      )}
      {fichaPopup?.tipo === 'meta' && (
        <Popup numerico titulo="Treinos por semana (0 para tirar a meta)" inicial={meta || ''} onFechar={() => setFichaPopup(null)} onOk={(v) => onConfig({ metaSemanal: Math.min(7, Math.max(0, Math.round(numero(v)))) })} />
      )}
      {confirmar && (
        <Confirmar titulo={confirmar.titulo} texto={confirmar.texto} acao={confirmar.acao} onConfirmar={confirmar.fazer} onFechar={() => setConfirmar(null)} />
      )}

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

      <div className={preenchido ? 'salvar fixo' : 'salvar'}>
        {aviso && <p className="aviso" role="status">{aviso}</p>}
        <button className="principal" onClick={() => salvarTreino()}><Check size={18} /> {editar ? 'Salvar alterações' : 'Salvar treino'}</button>
      </div>
    </>
  );
}
