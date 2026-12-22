const DIA = 86400000;

// Datas sempre como 'AAAA-MM-DD' no horário local (nunca toISOString, que usa UTC).
export const paraTexto = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const paraData = (t) => {
  const [a, m, d] = t.split('-').map(Number);
  return new Date(a, m - 1, d);
};
export const somarDias = (t, n) => {
  const d = paraData(t);
  d.setDate(d.getDate() + n);
  return paraTexto(d);
};
export const hoje = () => paraTexto(new Date());
export const dataBR = (t) => t.split('-').reverse().join('/');

// Aceita vírgula decimal ("6,5").
export const numero = (v) => Number(String(v ?? '').replace(',', '.')) || 0;

export const distanciaKm = (minutos, velocidade) =>
  Math.round((numero(minutos) / 60) * numero(velocidade) * 100) / 100;

// Registros antigos guardavam um só número de séries, repetições e carga.
export function comSeries(exercicio) {
  if (Array.isArray(exercicio.series)) return exercicio;
  const { nome, series, reps, carga } = exercicio;
  const total = Math.min(Math.max(Math.round(numero(series)), 1), 20);
  return { nome, series: Array.from({ length: total }, () => ({ reps: reps || '', carga: carga || '' })) };
}

// Maior carga de um exercício em cada data, em ordem cronológica.
export function historicoCarga(treinos, nome) {
  const porData = {};
  for (const t of treinos) {
    for (const e of t.exercicios) {
      if (e.nome !== nome) continue;
      for (const s of e.series) {
        if (numero(s.carga) > 0) porData[t.data] = Math.max(porData[t.data] || 0, numero(s.carga));
      }
    }
  }
  return Object.keys(porData).sort().map((data) => ({ data, valor: porData[data] }));
}

export function ultimoRegistro(treinos, nome) {
  const ordenados = [...treinos].sort((a, b) => b.data.localeCompare(a.data));
  for (const t of ordenados) {
    const e = t.exercicios.find((x) => x.nome === nome);
    if (e) return e;
  }
  return null;
}

// Segunda a domingo da semana da data de referência, marcando os dias com treino.
export function semanaDe(treinos, referencia) {
  const inicio = somarDias(referencia, -((paraData(referencia).getDay() + 6) % 7));
  const feitos = new Set(treinos.map((t) => t.data));
  return Array.from({ length: 7 }, (_, i) => {
    const data = somarDias(inicio, i);
    return { data, treinou: feitos.has(data), hoje: data === referencia };
  });
}

// Volume levantado: soma de repetições × carga.
export const volume = (exercicios) =>
  exercicios.reduce((total, e) => total + e.series.reduce((s, x) => s + numero(x.reps) * numero(x.carga), 0), 0);

// Troca o nome na lista; se o novo já existir, os dois viram um só.
export const renomearNaLista = (lista, antigo, novo) => [...new Set(lista.map((x) => (x === antigo ? novo : x)))];

// Treinos (dias distintos) desde a segunda-feira da semana da data de referência.
export function diasNaSemana(treinos, referencia) {
  const inicio = somarDias(referencia, -((paraData(referencia).getDay() + 6) % 7));
  return new Set(treinos.filter((t) => t.data >= inicio && t.data <= referencia).map((t) => t.data)).size;
}

// Tendência linear (mínimos quadrados) até a meta. Serve para carga (subir)
// e para peso corporal (subir ou descer).
export function projetar(pontos, meta, referencia) {
  if (!meta) return { status: 'sem-meta' };
  if (pontos.length < 4) return { status: 'poucos-dados' };
  const x0 = paraData(pontos[0].data).getTime();
  const xs = pontos.map((p) => Math.round((paraData(p.data).getTime() - x0) / DIA));
  if (xs[xs.length - 1] < 14) return { status: 'poucos-dados' };

  const n = pontos.length;
  const mx = xs.reduce((s, x) => s + x, 0) / n;
  const my = pontos.reduce((s, p) => s + p.valor, 0) / n;
  const inclinacao =
    xs.reduce((s, x, i) => s + (x - mx) * (pontos[i].valor - my), 0) /
    xs.reduce((s, x) => s + (x - mx) ** 2, 0);

  const inicial = pontos[0].valor;
  const atual = pontos[n - 1].valor;
  const subindo = meta >= inicial;
  if (subindo ? atual >= meta : atual <= meta) return { status: 'alcancada' };
  const porSemana = inclinacao * 7;
  if (subindo ? inclinacao <= 0.001 : inclinacao >= -0.001) return { status: 'sem-avanco', porSemana };

  // Dia em que a linha de tendência cruza a meta.
  const xMeta = (meta - my) / inclinacao + mx;
  const xHoje = Math.round((paraData(referencia).getTime() - x0) / DIA);
  const faltam = Math.max(7, Math.ceil(xMeta - xHoje));
  if (faltam > 730) return { status: 'distante', porSemana };
  return { status: 'ok', data: somarDias(referencia, faltam), porSemana };
}

export const maiorCarga = (series) => Math.max(0, ...series.map((s) => numero(s.carga)));

// Exercícios que passaram da maior carga já registrada (o primeiro registro não conta).
export function recordes(treinos, exercicios) {
  return exercicios.flatMap((e) => {
    const antes = historicoCarga(treinos, e.nome).map((p) => p.valor);
    const carga = maiorCarga(e.series);
    return antes.length && carga > Math.max(...antes) ? [{ nome: e.nome, carga }] : [];
  });
}

export const duracaoTexto = (min) => {
  const total = Math.round(min);
  return total < 60 ? `${total}min` : `${Math.floor(total / 60)}h ${String(total % 60).padStart(2, '0')}min`;
};

// Minutos de treino somados por dia, em ordem cronológica.
export function temposPorDia(treinos) {
  const porData = {};
  for (const t of treinos) if (t.duracao > 0) porData[t.data] = (porData[t.data] || 0) + t.duracao;
  return Object.keys(porData).sort().map((data) => ({ data, valor: porData[data] }));
}
