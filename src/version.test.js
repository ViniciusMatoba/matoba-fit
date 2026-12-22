import { describe, it, expect } from 'vitest';
import { CHANGELOG, APP_VERSION } from './version';
import pkg from '../package.json';

const comoNumero = (v) => v.split('.').reduce((total, parte) => total * 1000 + Number(parte), 0);

describe('versão', () => {
  it('é a mesma no package.json', () => {
    expect(pkg.version).toBe(APP_VERSION);
  });

  it('o histórico vai da mais nova para a mais antiga, sem repetir', () => {
    const numeros = CHANGELOG.map((c) => comoNumero(c.version));
    expect(numeros).toEqual([...new Set(numeros)].sort((a, b) => b - a));
  });
});
