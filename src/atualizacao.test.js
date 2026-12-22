import { describe, it, expect } from 'vitest';
import { ocupado } from './atualizacao';

const pagina = (achou, digitando) => ({ querySelector: () => (achou ? {} : null), activeElement: { matches: () => digitando } });

describe('atualização automática', () => {
  it('espera enquanto há janela aberta, edição ou digitação', () => {
    expect(ocupado(pagina(false, false))).toBe(false);
    expect(ocupado(pagina(true, false))).toBe(true);
    expect(ocupado(pagina(false, true))).toBe(true);
  });
});
