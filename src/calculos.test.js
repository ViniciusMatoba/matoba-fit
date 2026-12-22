import { describe, it, expect } from 'vitest';
import { distanciaKm, comSeries, textoSeries, historicoCarga, ultimoRegistro, diasNaSemana, projetar, somarDias } from './calculos';

const pontos = (valores, inicio = '2026-10-01') =>
  valores.map((valor, i) => ({ data: somarDias(inicio, i * 7), valor }));

describe('calculos', () => {
  it('calcula a distância da esteira aceitando vírgula', () => {
    expect(distanciaKm('20', '6,5')).toBe(2.17);
    expect(distanciaKm('', '6')).toBe(0);
  });

  it('usa a maior carga do dia e o registro mais recente', () => {
    const treinos = [
      { data: '2026-12-10', exercicios: [{ nome: 'Supino', series: [{ carga: '30' }, { carga: '35' }, { carga: '32' }] }] },
      { data: '2026-12-03', exercicios: [{ nome: 'Supino', series: [{ carga: '28' }] }] },
    ];
    expect(historicoCarga(treinos, 'Supino')).toEqual([
      { data: '2026-12-03', valor: 28 },
      { data: '2026-12-10', valor: 35 },
    ]);
    expect(ultimoRegistro(treinos, 'Supino').series).toHaveLength(3);
    expect(ultimoRegistro(treinos, 'Remada')).toBeNull();
  });

  it('converte o registro antigo em uma linha por série', () => {
    const novo = comSeries({ nome: 'Supino', series: '3', reps: '12', carga: '40' });
    expect(novo.series).toEqual(Array(3).fill({ reps: '12', carga: '40' }));
    expect(comSeries(novo)).toBe(novo);
    expect(textoSeries([{ reps: '12', carga: '40' }, { reps: '8', carga: '' }])).toBe('12 × 40 kg · 8 × sem carga');
  });

  it('conta dias treinados a partir de segunda-feira', () => {
    // 20/12/2026 é domingo; 21 é segunda.
    const treinos = ['2026-12-20', '2026-12-21', '2026-12-21', '2026-12-22'].map((data) => ({ data }));
    expect(diasNaSemana(treinos, '2026-12-22')).toBe(2);
  });

  it('projeta a data da meta pela tendência', () => {
    const r = projetar(pontos([40, 42, 44, 46]), 50, '2026-10-22');
    expect(r.status).toBe('ok');
    expect(r.data).toBe('2026-11-05');
    expect(r.porSemana).toBeCloseTo(2);
  });

  it('projeta perda de peso', () => {
    expect(projetar(pontos([90, 89, 88, 87]), 85, '2026-10-22').status).toBe('ok');
  });

  it('não inventa previsão sem base', () => {
    expect(projetar(pontos([40, 42]), 50, '2026-10-08').status).toBe('poucos-dados');
    expect(projetar(pontos([40, 40, 40, 40]), 50, '2026-10-22').status).toBe('sem-avanco');
    expect(projetar(pontos([40, 45, 48, 50]), 50, '2026-10-22').status).toBe('alcancada');
    expect(projetar(pontos([40, 42, 44, 46]), 0, '2026-10-22').status).toBe('sem-meta');
  });
});
