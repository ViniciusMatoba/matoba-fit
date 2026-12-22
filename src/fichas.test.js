import { describe, it, expect } from 'vitest';
import { salvarFicha, abrirFicha, proximoNome } from './fichas';
import { recordes, duracaoTexto, temposPorDia } from './calculos';

const ex = (carga, extra) => ({ nome: 'Supino reto', series: [{ reps: '10', carga, ...extra }] });
const treino = { tipos: ['Peito'], exercicios: [ex('30', { feita: true })], cardios: [] };

describe('fichas', () => {
  it('cria e substitui pelo mesmo nome, sem a marca de série feita', () => {
    const [a] = salvarFicha([], 'Treino A', treino);
    expect(a.exercicios[0].series).toEqual([{ reps: '10', carga: '30' }]);
    const depois = salvarFicha([a], 'treino a', { ...treino, tipos: ['Perna'] });
    expect(depois).toHaveLength(1);
    expect(depois[0].id).toBe(a.id);
    expect(depois[0].tipos).toEqual(['Perna']);
  });

  it('abre com a carga do último treino, ou a da ficha', () => {
    const [f] = salvarFicha([], 'A', treino);
    expect(abrirFicha(f, []).exercicios[0].series[0].carga).toBe('30');
    const feitos = [{ data: '2026-12-01', exercicios: [ex('35')] }, { data: '2026-12-10', exercicios: [ex('40')] }];
    expect(abrirFicha(f, feitos).exercicios[0].series[0].carga).toBe('40');
  });

  it('sugere o próximo nome livre', () => {
    expect(proximoNome([{ nome: 'Treino A' }])).toBe('Treino B');
  });
});

describe('recordes', () => {
  const antes = [{ data: '2026-12-01', exercicios: [ex('40')] }];
  it('só conta quando passa da maior carga anterior', () => {
    expect(recordes(antes, [ex('42,5')])).toEqual([{ nome: 'Supino reto', carga: 42.5 }]);
    expect(recordes(antes, [ex('40')])).toEqual([]);
    expect(recordes([], [ex('40')])).toEqual([]);
  });
});

describe('tempo de treino', () => {
  it('escreve e soma por dia', () => {
    expect([duracaoTexto(45), duracaoTexto(65)]).toEqual(['45min', '1h 05min']);
    expect(temposPorDia([{ data: '2026-12-02', duracao: 30 }, { data: '2026-12-01', duracao: 50 }, { data: '2026-12-02', duracao: 20 }, { data: '2026-12-03' }]))
      .toEqual([{ data: '2026-12-01', valor: 50 }, { data: '2026-12-02', valor: 50 }]);
  });
});
