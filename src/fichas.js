import { ultimoRegistro } from './calculos';

const copiarSeries = (series) => series.map((s) => ({ reps: s.reps, carga: s.carga }));

// Guarda o treino como ficha; um nome repetido substitui a ficha antiga.
export function salvarFicha(fichas, nome, { tipos, exercicios, cardios }) {
  const igual = fichas.find((f) => f.nome.toLowerCase() === nome.toLowerCase());
  const nova = {
    id: igual?.id ?? `f-${Date.now()}`,
    nome,
    tipos: [...tipos],
    exercicios: exercicios.map((e) => ({ nome: e.nome, series: copiarSeries(e.series) })),
    cardios: cardios.map((c) => ({ ...c })),
  };
  return igual ? fichas.map((f) => (f.id === igual.id ? nova : f)) : [...fichas, nova];
}

// Preenche com as cargas do último treino; sem registro, usa as guardadas na ficha.
export const abrirFicha = (ficha, treinos) => ({
  tipos: [...ficha.tipos],
  exercicios: ficha.exercicios.map((e) => ({ nome: e.nome, series: copiarSeries((ultimoRegistro(treinos, e.nome) || e).series) })),
  cardios: (ficha.cardios || []).map((c) => ({ ...c })),
});

// "Treino A", "Treino B"... o primeiro nome ainda livre.
export function proximoNome(fichas) {
  const usados = new Set(fichas.map((f) => f.nome.toLowerCase()));
  for (const letra of 'ABCDEFGHIJ') if (!usados.has(`treino ${letra.toLowerCase()}`)) return `Treino ${letra}`;
  return '';
}
