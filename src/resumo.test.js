import { describe, it, expect } from 'vitest';
import { montarResumo } from './resumo';

describe('resumo do painel', () => {
  it('leva treinos recentes e o último peso, sem exemplos nem campos vazios', () => {
    const r = montarResumo({
      treinos: [{ data: '2026-12-20', tipos: ['Peito'], duracao: 50 }, { data: '2026-01-01', tipos: [] }, { data: '2026-12-21', exemplo: true, tipos: [] }],
      pesos: [{ data: '2026-12-10', valor: 80 }, { data: '2026-12-01', valor: 81 }],
    }, '2026-12-22');
    expect(r.treinos).toEqual([{ data: '2026-12-20', duracao: 50, tipos: ['Peito'] }]);
    expect(r.peso).toEqual({ data: '2026-12-10', valor: 80 });
    // O banco recusa campos "undefined".
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });
});
