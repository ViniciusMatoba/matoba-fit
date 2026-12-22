import { projetar, somarDias } from './calculos';

// Resumo que o Matoba Painel exibe. Leva as datas cruas para o painel montar
// "esta semana" no dia em que for aberto.
export function montarResumo({ treinos, pesos, metaSemanal, metaPeso }, hoje) {
  const reais = treinos.filter((t) => !t.exemplo).sort((a, b) => a.data.localeCompare(b.data));
  const desde = somarDias(hoje, -60);
  const recentes = reais.filter((t) => t.data >= desde);
  const medidos = pesos.filter((p) => !p.exemplo).sort((a, b) => a.data.localeCompare(b.data));
  const previsao = projetar(medidos, metaPeso, hoje);

  return {
    versaoDoResumo: 1,
    // Sem treino recente, leva ao menos o último.
    treinos: (recentes.length ? recentes : reais.slice(-1)).map((t) => ({ data: t.data, duracao: t.duracao || 0, tipos: t.tipos || [] })),
    metaSemanal: metaSemanal || 0,
    peso: medidos.length ? { data: medidos.at(-1).data, valor: medidos.at(-1).valor } : null,
    metaPeso: metaPeso || 0,
    previsaoPeso: { status: previsao.status, data: previsao.data || null },
  };
}
