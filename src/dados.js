import { hoje, somarDias, comSeries } from './calculos';

export const EXERCICIOS = {
  Peito: ['Supino reto', 'Supino inclinado', 'Crucifixo', 'Peck deck', 'Crossover'],
  Costas: ['Puxada frontal', 'Remada baixa', 'Remada curvada', 'Serrote', 'Pulldown'],
  Perna: ['Agachamento', 'Leg press', 'Cadeira extensora', 'Mesa flexora', 'Panturrilha', 'Stiff'],
  Ombro: ['Desenvolvimento', 'Elevação lateral', 'Elevação frontal', 'Crucifixo inverso'],
  Bíceps: ['Rosca direta', 'Rosca alternada', 'Rosca martelo', 'Rosca scott'],
  Tríceps: ['Tríceps pulley', 'Tríceps testa', 'Tríceps corda', 'Mergulho'],
  Abdômen: ['Abdominal supra', 'Abdominal infra', 'Prancha'],
};
export const TIPOS = Object.keys(EXERCICIOS);
export const CARDIOS = ['Esteira', 'Bicicleta', 'Elíptico', 'Escada', 'Corrida na rua', 'Outro'];

// Dados fictícios das últimas 8 semanas, só para as telas não começarem vazias.
export function dadosExemplo() {
  const base = hoje();
  const treinos = [];
  const fichas = [
    { dias: 6, tipos: ['Costas', 'Bíceps'], ex: [['Puxada frontal', 35, 2], ['Remada baixa', 30, 1.5], ['Rosca direta', 8, 0.5]] },
    { dias: 4, tipos: ['Peito', 'Tríceps'], ex: [['Supino reto', 30, 1.5], ['Crucifixo', 10, 0.5], ['Tríceps pulley', 20, 1]] },
    { dias: 2, tipos: ['Perna'], ex: [['Agachamento', 40, 2.5], ['Leg press', 100, 5], ['Cadeira extensora', 35, 2]] },
  ];
  for (let semana = 7; semana >= 0; semana--) {
    fichas.forEach((f, i) => {
      treinos.push({
        id: `exemplo-${semana}-${i}`,
        exemplo: true,
        data: somarDias(base, -(semana * 7 + f.dias)),
        academia: 'Academia Exemplo',
        tipos: f.tipos,
        exercicios: f.ex.map(([nome, inicial, passo]) => {
          const topo = inicial + passo * (7 - semana);
          return { nome, series: [['12', 0.8], ['10', 0.9], ['8', 1]].map(([reps, parte]) => (
            { reps, carga: String(Math.round(topo * parte * 2) / 2).replace('.', ',') }
          )) };
        }),
        cardios: i === 0 ? [{ tipo: 'Esteira', minutos: '20', velocidade: '6,5' }] : [],
      });
    });
  }
  const pesos = [82, 81.6, 81.5, 81, 80.6, 80.5, 80.1, 79.8].map((valor, i) => ({
    exemplo: true, data: somarDias(base, -(7 - i) * 7 - 1), valor,
  }));
  return { treinos, pesos, academias: ['Academia Exemplo'], metas: { 'Puxada frontal': 60 }, metaPeso: 77 };
}

const CHAVE = 'matoba-fit:v1';

const comPadroes = (d) => ({ ...d, medidas: d.medidas || [], metasMedidas: d.metasMedidas || {}, fichas: d.fichas || [], metaSemanal: d.metaSemanal || 0 });

export function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo?.treinos) {
      return comPadroes({ ...salvo, treinos: salvo.treinos.map((t) => ({ ...t, exercicios: t.exercicios.map(comSeries) })) });
    }
  } catch { /* armazenamento indisponível ou corrompido */ }
  return comPadroes(dadosExemplo());
}

export function salvar(dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
    return true;
  } catch {
    return false;
  }
}

// Remove só o que é exemplo; o que foi registrado pela pessoa fica.
export function semExemplos(d) {
  const treinos = d.treinos.filter((t) => !t.exemplo);
  return {
    ...d,
    treinos,
    pesos: d.pesos.filter((p) => !p.exemplo),
    academias: d.academias.filter((a) => a !== 'Academia Exemplo' || treinos.some((t) => t.academia === a)),
    metas: {},
    metaPeso: 0,
  };
}
